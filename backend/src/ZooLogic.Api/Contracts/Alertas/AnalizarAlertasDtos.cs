using System.ComponentModel.DataAnnotations;

namespace ZooLogic.Api.Contracts.Alertas;

/// <summary>Petición de análisis; sin AnimalId analiza todo el censo.</summary>
public sealed record AnalizarAlertasRequest
{
    /// <summary>Identificador del animal a analizar; si se omite se analiza todo el censo.</summary>
    [Range(1, int.MaxValue, ErrorMessage = "El identificador del animal debe ser mayor que cero.")]
    public int? AnimalId { get; init; }
}

/// <summary>Resultado del análisis de alertas con IA simulada.</summary>
/// <param name="AnimalesAnalizados">Número de animales recorridos por las reglas.</param>
/// <param name="AlertasGeneradas">Alertas nuevas guardadas en este análisis.</param>
/// <param name="AlertasOmitidas">Condiciones detectadas que ya tenían una alerta abierta del mismo tipo.</param>
/// <param name="Alertas">Condiciones detectadas, con su motivo y su estado actual.</param>
public sealed record AnalisisAlertasResponse(
    int AnimalesAnalizados,
    int AlertasGeneradas,
    int AlertasOmitidas,
    IReadOnlyList<AlertaResponse> Alertas);
