import axios from 'axios'

const API_URL = 'https://swapi.py4e.com/api'

export const getCharacters = async (page = 1, { signal } = {}) => {
  const response = await axios.get(`${API_URL}/people/?page=${page}`, { signal })
  return response.data
}

export const getCharacter = async (id, { signal } = {}) => {
  const response = await axios.get(`${API_URL}/people/${id}/`, { signal })
  return response.data
}
