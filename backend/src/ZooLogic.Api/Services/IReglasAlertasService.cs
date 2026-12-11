using ZooLogic.Api.Contracts.Alertas;

namespace ZooLogic.Api.Services;

/// <summary>Reglas locales y deterministas que generan alertas de salud con IA simulada.</summary>
public interface IReglasAlertasService
{
    /// <summary>
    /// Analiza el censo o un único animal y guarda las alertas nuevas sin duplicar
    /// las que ya están abiertas del mismo animal y tipo.
    /// </summary>
    /// <exception cref="ZooLogic.Api.Exceptions.RecursoNoEncontradoException">
    /// El animal indicado no existe.
    /// </exception>
    Task<AnalisisAlertasResponse> AnalizarAsync(
        AnalizarAlertasRequest request, CancellationToken cancellationToken);
}
