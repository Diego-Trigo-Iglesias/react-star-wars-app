import { useState, useEffect } from 'react'
import CharacterCard from '../components/CharacterCard'
import { getCharacters } from '../services/swapiService'

function CharacterList() {
  // Cada petición es un objeto nuevo: así se puede reintentar la misma página.
  const [request, setRequest] = useState({ page: 1 })
  const [settled, setSettled] = useState({ request: null, failed: false })
  // Última página cargada con éxito; se conserva si la siguiente falla.
  const [list, setList] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    getCharacters(request.page, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return
        setList({
          page: request.page,
          characters: data.results,
          next: data.next,
          previous: data.previous
        })
        setSettled({ request, failed: false })
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        console.error(err)
        setSettled({ request, failed: true })
      })

    return () => controller.abort()
  }, [request])

  if (settled.request !== request) {
    return <div className="loading" role="status">Cargando personajes...</div>
  }

  return (
    <div>
      <h1>Personajes de Star Wars</h1>
      {settled.failed && (
        <div className="error-message" role="alert">
          <p>Error al cargar la página {request.page}. Por favor, intenta de nuevo.</p>
          <button type="button" className="btn" onClick={() => setRequest({ page: request.page })}>
            Reintentar
          </button>
        </div>
      )}
      {list && (
        <>
          <div className="card-grid">
            {list.characters.map((character) => (
              <CharacterCard key={character.url} character={character} />
            ))}
          </div>
          <div className="page-controls">
            <button
              type="button"
              className="btn"
              onClick={() => setRequest({ page: list.page - 1 })}
              disabled={!list.previous}
              style={{ opacity: list.previous ? 1 : 0.5 }}
            >
              Página Anterior
            </button>
            <span>Página {list.page}</span>
            <button
              type="button"
              className="btn"
              onClick={() => setRequest({ page: list.page + 1 })}
              disabled={!list.next}
              style={{ opacity: list.next ? 1 : 0.5 }}
            >
              Página Siguiente
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default CharacterList
