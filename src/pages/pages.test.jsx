import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import CharacterDetail from './CharacterDetail'
import CharacterList from './CharacterList'
import { getCharacter, getCharacters } from '../services/swapiService'

vi.mock('../services/swapiService')

const character = (name) => ({
  name,
  url: `https://swapi.py4e.com/api/people/${name}/`,
  films: [],
  vehicles: [],
  starships: []
})
const page = (name, { next = null, previous = null } = {}) => ({
  results: [character(name)],
  next,
  previous
})

const renderDetail = (id) => render(
  <MemoryRouter initialEntries={[`/character/${id}`]}>
    <Link to="/character/2">Otro personaje</Link>
    <Routes>
      <Route path="/character/:id" element={<CharacterDetail />} />
    </Routes>
  </MemoryRouter>
)

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

test('si falla una página conserva la anterior y permite reintentar', async () => {
  getCharacters
    .mockResolvedValueOnce(page('Luke', { next: 'page=2' }))
    .mockRejectedValueOnce(new Error('sin red'))
    .mockResolvedValueOnce(page('Anakin', { previous: 'page=1' }))
  render(<CharacterList />, { wrapper: MemoryRouter })

  fireEvent.click(await screen.findByText('Página Siguiente'))

  expect((await screen.findByRole('alert')).textContent).toContain('página 2')
  expect(screen.getByText('Luke')).toBeTruthy()
  expect(screen.getByText('Página 1')).toBeTruthy()

  fireEvent.click(screen.getByText('Reintentar'))

  expect(await screen.findByText('Anakin')).toBeTruthy()
  expect(screen.getByText('Página 2')).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
  expect(getCharacters.mock.calls.map(([requested]) => requested)).toEqual([1, 2, 2])
})

test('distingue un personaje inexistente de un error de carga', async () => {
  getCharacter.mockRejectedValueOnce({ response: { status: 404 } })
  renderDetail('9999')
  expect((await screen.findByRole('alert')).textContent).toContain('No se encontró el personaje')
  expect(screen.getByText('Volver a la lista').getAttribute('href')).toBe('/')
  cleanup()

  getCharacter.mockRejectedValueOnce({ response: { status: 500 } })
  renderDetail('1')
  expect((await screen.findByRole('alert')).textContent).toContain('Error al cargar')
})

test('al cambiar de personaje cancela la petición e ignora la respuesta tardía', async () => {
  const pending = {}
  getCharacter.mockImplementation((id, { signal }) => new Promise((resolve) => {
    pending[id] = { resolve, signal }
  }))
  renderDetail('1')

  fireEvent.click(screen.getByText('Otro personaje'))
  expect(pending[1].signal.aborted).toBe(true)

  await act(async () => pending[2].resolve(character('Leia')))
  await act(async () => pending[1].resolve(character('Luke')))

  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Leia')
})
