using System.Globalization;
using Microsoft.EntityFrameworkCore;
using ZooLogic.Api.Contracts.Alimentacion;
using ZooLogic.Api.Data;
using ZooLogic.Api.Exceptions;
using ZooLogic.Api.Models;

namespace ZooLogic.Api.Services;

/// <summary>
/// Implementación de <see cref="IReglasDietaService"/>: propone una dieta por reglas
/// locales según el tipo de dieta y el grupo de la especie, con raciones por peso.
/// </summary>
internal sealed class ReglasDietaService(ZooDbContext db) : IReglasDietaService
{
    private const string OrigenIaSimulada = "IA simulada";
    private const string EstadoPropuesta = "Propuesta";
    private const int MaximoAlimentos = 4;

    private static readonly string[] Frecuencias = ["Diario", "Diario", "3 veces por semana", "3 veces por semana"];

    /// <inheritdoc />
    public async Task<DietaGeneradaResponse> GenerarAsync(
        GenerarDietaRequest request, CancellationToken cancellationToken)
    {
        var animal = await db.Animales
            .AsNoTracking()
            .Include(animal => animal.Especie)
            .FirstOrDefaultAsync(animal => animal.Id == request.AnimalId, cancellationToken)
            ?? throw new RecursoNoEncontradoException("No se encontró el animal indicado.");

        var especie = animal.Especie;

        var yaPropuesta = await db.Dietas
            .AsNoTracking()
            .AnyAsync(
                dieta => dieta.EspecieId == especie.Id &&
                         dieta.Estado == EstadoPropuesta &&
                         dieta.Origen == OrigenIaSimulada,
                cancellationToken);

        if (yaPropuesta)
        {
            throw new ReglaNegocioException(
                "La especie ya tiene una propuesta de dieta de IA simulada pendiente. " +
                "Valídala o descártala antes de generar otra.");
        }

        if (animal.PesoKg <= 0)
        {
            throw new ReglaNegocioException(
                "El peso del animal no es positivo; no se puede calcular la ración diaria.");
        }

        var factor = FactorRacion(especie.Grupo, especie.TipoDieta)
            ?? throw new ReglaNegocioException(
                $"No hay una ración definida para el grupo {especie.Grupo} " +
                $"y el tipo de dieta {especie.TipoDieta}.");

        var alimentos = await ElegirAlimentosAsync(especie.TipoDieta, especie.Grupo, cancellationToken);

        if (alimentos.Count == 0)
        {
            throw new ReglaNegocioException(
                "No hay alimentos compatibles en el catálogo para el tipo de dieta " +
                $"{especie.TipoDieta} y el grupo {especie.Grupo}.");
        }

        var racionTotal = Math.Round(animal.PesoKg * factor, 3, MidpointRounding.AwayFromZero);
        var proporciones = Proporciones(alimentos.Count);

        var lineas = new List<DietaLinea>(alimentos.Count);
        for (var i = 0; i < alimentos.Count; i++)
        {
            var cantidad = Math.Max(
                0.001m,
                Math.Round(racionTotal * proporciones[i], 3, MidpointRounding.AwayFromZero));

            lineas.Add(new DietaLinea
            {
                AlimentoId = alimentos[i].Id,
                CantidadKgDia = cantidad,
                Frecuencia = Frecuencias[i]
            });
        }

        var dieta = new Dieta
        {
            EspecieId = especie.Id,
            Nombre = Truncar($"Propuesta IA: {especie.NombreComun}", 100),
            Estado = EstadoPropuesta,
            ValidadaPor = null,
            Origen = OrigenIaSimulada,
            Lineas = lineas
        };

        db.Dietas.Add(dieta);
        await db.SaveChangesAsync(cancellationToken);

        var alimentoPorId = alimentos.ToDictionary(alimento => alimento.Id);
        var lineasResponse = lineas
            .Select(linea =>
            {
                var alimento = alimentoPorId[linea.AlimentoId];
                return new DietaLineaResponse(
                    linea.Id,
                    linea.AlimentoId,
                    alimento.Nombre,
                    alimento.Categoria,
                    linea.CantidadKgDia,
                    linea.Frecuencia,
                    linea.CantidadKgDia * alimento.KcalPorKg);
            })
            .ToList();

        var kcalTotales = lineasResponse.Sum(linea => linea.KcalDia);
        var porcentaje = factor * 100m;
        var textoAlimentos = alimentos.Count == 1 ? "1 alimento" : $"{alimentos.Count} alimentos";

        var motivo =
            $"Especie {especie.TipoDieta} del grupo {especie.Grupo}. " +
            $"Ración diaria estimada en {N(racionTotal, 3)} kg " +
            $"({N(porcentaje, 1)} % del peso de {N(animal.PesoKg, 2)} kg), " +
            $"repartida entre {textoAlimentos}. " +
            "Queda en estado Propuesta y requiere validación veterinaria; no se aplica automáticamente.";

        var respuesta = new DietaResponse(
            dieta.Id,
            dieta.EspecieId,
            especie.NombreComun,
            dieta.Nombre,
            dieta.Estado,
            dieta.ValidadaPor,
            dieta.Origen,
            lineas.Count,
            kcalTotales,
            PuedeAplicarse: false,
            lineasResponse);

        return new DietaGeneradaResponse(respuesta, motivo);
    }

    private async Task<IReadOnlyList<Alimento>> ElegirAlimentosAsync(
        string tipoDieta, string grupo, CancellationToken cancellationToken)
    {
        var nombres = AlimentosPreferidos(tipoDieta, grupo);

        if (nombres.Count == 0)
        {
            return [];
        }

        var existentes = await db.Alimentos
            .AsNoTracking()
            .Where(alimento => nombres.Contains(alimento.Nombre))
            .ToListAsync(cancellationToken);

        return nombres
            .Select(nombre => existentes.FirstOrDefault(alimento => alimento.Nombre == nombre))
            .Where(alimento => alimento is not null)
            .Select(alimento => alimento!)
            .Take(MaximoAlimentos)
            .ToList();
    }

    private static IReadOnlyList<string> AlimentosPreferidos(string tipoDieta, string grupo) =>
        (tipoDieta, grupo) switch
        {
            ("Carnivoro", "Mamifero") => ["Carne de res", "Hígado de pollo", "Pollo entero"],
            ("Carnivoro", "Ave") => ["Pollo entero", "Roedores"],
            ("Carnivoro", "Pez") => ["Pienso para peces", "Invertebrados varios"],
            ("Carnivoro", "Reptil") or ("Carnivoro", "Anfibio") =>
                ["Invertebrados varios", "Pollo entero"],
            ("Herbivoro", "Mamifero") =>
                ["Heno de alfalfa", "Ramas de acacia", "Zanahoria", "Verduras de hoja"],
            ("Herbivoro", "Reptil") => ["Verduras de hoja", "Fruta variada", "Heno de alfalfa"],
            ("Herbivoro", _) => ["Heno de alfalfa", "Verduras de hoja", "Fruta variada"],
            ("Omnivoro", "Ave") =>
                ["Pienso para flamencos", "Invertebrados varios", "Verduras de hoja"],
            ("Omnivoro", "Pez") => ["Pienso para peces", "Invertebrados varios"],
            ("Omnivoro", _) => ["Fruta variada", "Verduras de hoja", "Invertebrados varios"],
            _ => []
        };

    private static decimal? FactorRacion(string grupo, string tipoDieta) => grupo switch
    {
        "Mamifero" => tipoDieta switch
        {
            "Carnivoro" => 0.020m,
            "Herbivoro" => 0.012m,
            "Omnivoro" => 0.015m,
            _ => null
        },
        "Ave" => 0.150m,
        "Reptil" => 0.008m,
        "Anfibio" => 0.350m,
        "Pez" => 0.050m,
        _ => null
    };

    private static decimal[] Proporciones(int cantidad) => cantidad switch
    {
        1 => [1m],
        2 => [0.60m, 0.40m],
        3 => [0.50m, 0.30m, 0.20m],
        _ => [0.40m, 0.25m, 0.20m, 0.15m]
    };

    private static string Truncar(string valor, int maximo) =>
        valor.Length <= maximo ? valor : valor[..maximo];

    private static string N(decimal valor, int decimales) =>
        valor.ToString("F" + decimales.ToString(CultureInfo.InvariantCulture), CultureInfo.InvariantCulture);
}
