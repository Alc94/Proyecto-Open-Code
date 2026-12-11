using System.Globalization;
using Microsoft.EntityFrameworkCore;
using ZooLogic.Api.Contracts.Alertas;
using ZooLogic.Api.Data;
using ZooLogic.Api.Exceptions;
using ZooLogic.Api.Models;

namespace ZooLogic.Api.Services;

/// <summary>
/// Implementación de <see cref="IReglasAlertasService"/> con reglas locales deterministas.
/// No usa aleatoriedad ni servicios externos: los mismos datos producen las mismas alertas.
/// </summary>
internal sealed class ReglasAlertasService(ZooDbContext db) : IReglasAlertasService
{
    // Regla de peso: variación porcentual respecto a la consulta anterior.
    private const decimal PerdidaPesoMinima = 5m;
    private const decimal PerdidaPesoGrave = 8m;
    private const decimal PerdidaPesoCritica = 12m;

    // Regla de consumo: media porcentual de los dos últimos registros.
    private const decimal ConsumoUmbralNormal = 80m;
    private const decimal ConsumoUmbralMedio = 70m;
    private const decimal ConsumoUmbralAlto = 60m;
    private const decimal ConsumoUmbralCritico = 50m;

    // Regla de temperatura: desviación en grados fuera del rango del grupo.
    private const decimal DesviacionTemperaturaMedia = 0.2m;
    private const decimal DesviacionTemperaturaAlta = 0.5m;
    private const decimal DesviacionTemperaturaCritica = 1.0m;

    // Regla de tratamiento activo sin seguimiento.
    private const int DiasTratamientoSinSeguimiento = 20;
    private const int DiasSinConsulta = 7;
    private const int DiasTratamientoGrave = 45;

    private static readonly IReadOnlyDictionary<string, (decimal Min, decimal Max)> RangosTemperatura =
        new Dictionary<string, (decimal Min, decimal Max)>(StringComparer.Ordinal)
        {
            ["Mamifero"] = (36.0m, 39.0m),
            ["Ave"] = (39.0m, 41.0m),
            ["Reptil"] = (24.0m, 32.0m),
            ["Anfibio"] = (18.0m, 24.0m),
            ["Pez"] = (22.0m, 27.0m)
        };

    /// <inheritdoc />
    public async Task<AnalisisAlertasResponse> AnalizarAsync(
        AnalizarAlertasRequest request, CancellationToken cancellationToken)
    {
        var ahora = DateTimeOffset.UtcNow;

        var consulta = db.Animales
            .AsNoTracking()
            .Include(animal => animal.Especie)
            .Include(animal => animal.Consultas)
                .ThenInclude(consultaVeterinaria => consultaVeterinaria.Tratamientos)
            .Include(animal => animal.RegistrosAlimentacion)
            .AsSplitQuery();

        if (request.AnimalId is int animalId)
        {
            consulta = consulta.Where(animal => animal.Id == animalId);
        }

        var animales = await consulta
            .OrderBy(animal => animal.Id)
            .ToListAsync(cancellationToken);

        if (request.AnimalId is not null && animales.Count == 0)
        {
            throw new RecursoNoEncontradoException("No se encontró el animal indicado.");
        }

        var candidatas = new List<Candidata>();
        foreach (var animal in animales)
        {
            AgregarCandidatas(animal, ahora, candidatas);
        }

        var existentes = await CargarAlertasAbiertasAsync(animales, cancellationToken);

        var nuevas = new List<AlertaSalud>();
        var omitidas = 0;
        var entradas = new List<(Animal Animal, AlertaSalud Alerta)>(candidatas.Count);

        foreach (var candidata in candidatas)
        {
            if (existentes.TryGetValue((candidata.Animal.Id, candidata.Tipo), out var alertaExistente))
            {
                omitidas++;
                entradas.Add((candidata.Animal, alertaExistente));
                continue;
            }

            var alerta = new AlertaSalud
            {
                AnimalId = candidata.Animal.Id,
                Fecha = ahora,
                Gravedad = candidata.Gravedad,
                Tipo = candidata.Tipo,
                Mensaje = candidata.Mensaje,
                Estado = "Abierta",
                Origen = "IA simulada"
            };

            nuevas.Add(alerta);
            entradas.Add((candidata.Animal, alerta));
        }

        if (nuevas.Count > 0)
        {
            db.AlertasSalud.AddRange(nuevas);
            await db.SaveChangesAsync(cancellationToken);
        }

        var respuesta = entradas
            .Select(entrada => Mapear(entrada.Alerta, entrada.Animal))
            .ToList();

        return new AnalisisAlertasResponse(animales.Count, nuevas.Count, omitidas, respuesta);
    }

    private async Task<Dictionary<(int AnimalId, string Tipo), AlertaSalud>> CargarAlertasAbiertasAsync(
        List<Animal> animales, CancellationToken cancellationToken)
    {
        if (animales.Count == 0)
        {
            return [];
        }

        var ids = animales.Select(animal => animal.Id).ToList();
        var abiertas = await db.AlertasSalud
            .AsNoTracking()
            .Where(alerta => alerta.Estado == "Abierta" && ids.Contains(alerta.AnimalId))
            .ToListAsync(cancellationToken);

        return abiertas
            .GroupBy(alerta => (alerta.AnimalId, alerta.Tipo))
            .ToDictionary(grupo => grupo.Key, grupo => grupo.First());
    }

    private static void AgregarCandidatas(Animal animal, DateTimeOffset ahora, List<Candidata> destino)
    {
        AgregarEstado(animal, destino);
        AgregarPeso(animal, destino);
        AgregarConsumo(animal, destino);
        AgregarTemperatura(animal, destino);
        AgregarTratamiento(animal, ahora, destino);
    }

    private static void AgregarEstado(Animal animal, List<Candidata> destino)
    {
        switch (animal.Estado)
        {
            case "Cuarentena":
                destino.Add(new Candidata(
                    animal,
                    "Estado",
                    "Media",
                    "Estado: el animal está en Cuarentena y conviene revisar su seguimiento."));
                break;
            case "EnObservacion":
                destino.Add(new Candidata(
                    animal,
                    "Estado",
                    "Baja",
                    "Estado: el animal está en EnObservacion y conviene revisar su seguimiento."));
                break;
        }
    }

    private static void AgregarPeso(Animal animal, List<Candidata> destino)
    {
        var pesos = animal.Consultas
            .Where(consulta => consulta.PesoKg.HasValue)
            .OrderByDescending(consulta => consulta.Fecha)
            .ThenByDescending(consulta => consulta.Id)
            .Take(2)
            .ToList();

        if (pesos.Count < 2)
        {
            return;
        }

        var actual = pesos[0].PesoKg!.Value;
        var anterior = pesos[1].PesoKg!.Value;

        if (anterior <= 0)
        {
            return;
        }

        var variacion = (actual - anterior) / anterior * 100m;
        if (variacion > -PerdidaPesoMinima)
        {
            return;
        }

        var gravedad = variacion <= -PerdidaPesoCritica
            ? "Critica"
            : variacion <= -PerdidaPesoGrave
                ? "Alta"
                : "Media";

        var mensaje =
            $"Peso: {N(actual, 1)} kg frente a {N(anterior, 1)} kg en la consulta anterior ({N(variacion, 1)} %). " +
            "Umbral de alerta: pérdida ≥ 5 %.";

        destino.Add(new Candidata(animal, "Peso", gravedad, mensaje));
    }

    private static void AgregarConsumo(Animal animal, List<Candidata> destino)
    {
        var registros = animal.RegistrosAlimentacion
            .OrderByDescending(registro => registro.Fecha)
            .ThenByDescending(registro => registro.Id)
            .Take(2)
            .ToList();

        if (registros.Count < 2)
        {
            return;
        }

        var media = registros.Average(registro => registro.Consumido);
        if (media >= ConsumoUmbralNormal)
        {
            return;
        }

        var gravedad = media < ConsumoUmbralCritico
            ? "Critica"
            : media < ConsumoUmbralAlto
                ? "Alta"
                : media < ConsumoUmbralMedio
                    ? "Media"
                    : "Baja";

        var mensaje =
            $"Consumo: media del {N(media, 1)} % en los 2 últimos registros. " +
            "Umbral de alerta: media < 80 %.";

        destino.Add(new Candidata(animal, "Consumo", gravedad, mensaje));
    }

    private static void AgregarTemperatura(Animal animal, List<Candidata> destino)
    {
        var ultima = animal.Consultas
            .Where(consulta => consulta.Temperatura.HasValue)
            .OrderByDescending(consulta => consulta.Fecha)
            .ThenByDescending(consulta => consulta.Id)
            .FirstOrDefault();

        if (ultima is null || !RangosTemperatura.TryGetValue(animal.Especie.Grupo, out var rango))
        {
            return;
        }

        var temperatura = ultima.Temperatura!.Value;
        var desviacion = temperatura < rango.Min
            ? rango.Min - temperatura
            : temperatura > rango.Max
                ? temperatura - rango.Max
                : 0m;

        if (desviacion <= 0)
        {
            return;
        }

        var gravedad = desviacion >= DesviacionTemperaturaCritica
            ? "Critica"
            : desviacion >= DesviacionTemperaturaAlta
                ? "Alta"
                : desviacion >= DesviacionTemperaturaMedia
                    ? "Media"
                    : "Baja";

        var mensaje =
            $"Temperatura: {N(temperatura, 1)} °C; rango esperado para {animal.Especie.Grupo}: " +
            $"{N(rango.Min, 1)}-{N(rango.Max, 1)} °C.";

        destino.Add(new Candidata(animal, "Temperatura", gravedad, mensaje));
    }

    private static void AgregarTratamiento(Animal animal, DateTimeOffset ahora, List<Candidata> destino)
    {
        var ultimaConsulta = animal.Consultas
            .OrderByDescending(consulta => consulta.Fecha)
            .ThenByDescending(consulta => consulta.Id)
            .FirstOrDefault();

        var sinSeguimiento = ultimaConsulta is null ||
                             ultimaConsulta.Fecha < ahora.AddDays(-DiasSinConsulta);

        if (!sinSeguimiento)
        {
            return;
        }

        var tratamiento = animal.Consultas
            .SelectMany(consulta => consulta.Tratamientos)
            .Where(tratamiento => tratamiento.FechaFin is null)
            .OrderBy(tratamiento => tratamiento.FechaInicio)
            .ThenBy(tratamiento => tratamiento.Id)
            .FirstOrDefault(tratamiento =>
                (ahora - tratamiento.FechaInicio).TotalDays >= DiasTratamientoSinSeguimiento);

        if (tratamiento is null)
        {
            return;
        }

        var dias = (int)Math.Floor((ahora - tratamiento.FechaInicio).TotalDays);
        var gravedad = dias >= DiasTratamientoGrave ? "Alta" : "Media";

        var mensaje =
            $"Tratamiento: activo desde hace {dias} días " +
            $"(inicio {tratamiento.FechaInicio.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture)}) " +
            "y sin consulta en los últimos 7 días.";

        destino.Add(new Candidata(animal, "Tratamiento", gravedad, mensaje));
    }

    private static AlertaResponse Mapear(AlertaSalud alerta, Animal animal) =>
        new(
            alerta.Id,
            alerta.AnimalId,
            animal.Nombre,
            animal.Especie.NombreComun,
            alerta.Fecha,
            alerta.Gravedad,
            alerta.Tipo,
            alerta.Mensaje,
            alerta.Estado,
            alerta.Origen,
            alerta.Gravedad is "Alta" or "Critica");

    private static string N(decimal valor, int decimales) =>
        valor.ToString("F" + decimales.ToString(CultureInfo.InvariantCulture), CultureInfo.InvariantCulture);

    private sealed record Candidata(Animal Animal, string Tipo, string Gravedad, string Mensaje);
}
