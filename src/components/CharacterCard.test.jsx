import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CharacterCard from './CharacterCard'

afterEach(cleanup)

const character = { name: 'Luke Skywalker', gender: 'male', height: '172', mass: '77' }

test.each([
  'https://swapi.py4e.com/api/people/1/',
  'https://swapi.py4e.com/api/people/1',
])('enlaza al detalle con el id de %s', (url) => {
  render(<CharacterCard character={{ ...character, url }} />, { wrapper: MemoryRouter })

  expect(screen.getByRole('link').getAttribute('href')).toBe('/character/1')
})
