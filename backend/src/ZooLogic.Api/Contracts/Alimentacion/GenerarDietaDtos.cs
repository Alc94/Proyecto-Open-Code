using System.ComponentModel.DataAnnotations;

namespace ZooLogic.Api.Contracts.Alimentacion;

/// <summary>Petición para generar una propuesta de dieta para un animal.</summary>
public sealed record GenerarDietaRequest
{
    /// <summary>Identificador del animal para el que se propone la dieta.</summary>
    [Range(1, int.MaxValue, ErrorMessage = "El identificador del animal debe ser mayor que cero.")]
    public required int AnimalId { get; init; }
}

/// <summary>Propuesta generada y explicación de la regla aplicada.</summary>
/// <param name="Dieta">Dieta creada con sus líneas y kcal diarias estimadas.</param>
/// <param name="Motivo">Explicación de la regla aplicada y del estado pendiente de validación.</param>
public sealed record DietaGeneradaResponse(
    DietaResponse Dieta,
    string Motivo);
