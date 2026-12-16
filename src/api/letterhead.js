import client from './client.js'
import { API_BASE_URL } from '../config/env.js'
import { shrinkLogo } from '../helper/shrinkPicture.js'
import { toBody } from './formBody.js'

export const getLetterhead = () => client.get('/hospital/letterhead').then((data) => data.letterhead)

export const saveLetterhead = (values) => client.put('/hospital/letterhead', values)

export const saveLogo = async (file) => client.put('/hospital/letterhead/logo', toBody({ file: await shrinkLogo(file) }))

export const removeLogo = () => client.delete('/hospital/letterhead/logo')

/** `at` is when it was put there, so that a new logo is not mistaken for the old one. */
export const logoUrl = (at) => `${API_BASE_URL}/hospital/logo?at=${encodeURIComponent(at)}`
