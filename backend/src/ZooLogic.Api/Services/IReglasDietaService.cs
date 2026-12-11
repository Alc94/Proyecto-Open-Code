using ZooLogic.Api.Contracts.Alimentacion;

namespace ZooLogic.Api.Services;

/// <summary>Reglas locales que generan propuestas de dieta para la especie de un animal.</summary>
public interface IReglasDietaService
{
    /// <summary>
    /// Crea una dieta en estado Propuesta con Origen "IA simulada" a partir del
    /// tipo de dieta y el grupo de la especie. Nunca la valida ni la aplica.
    /// </summary>
    /// <exception cref="ZooLogic.Api.Exceptions.RecursoNoEncontradoException">
    /// El animal indicado no existe.
    /// </exception>
    /// <exception cref="ZooLogic.Api.Exceptions.ReglaNegocioException">
    /// La especie ya tiene una propuesta pendiente, el peso no es positivo o no hay
    /// alimentos compatibles.
    /// </exception>
    Task<DietaGeneradaResponse> GenerarAsync(
        GenerarDietaRequest request, CancellationToken cancellationToken);
}
