import client from './client.js'
import { logoUrl } from './letterhead.js'
import { API_BASE_URL, SITE_SLUG } from '../config/env.js'
import { ROUTES } from '../constants/routes.js'
import { shrinkCover, shrinkSitePicture } from '../helper/shrinkPicture.js'
import { toBody } from './formBody.js'

// The hospital's page as visitors see it, at its own address

/** `{ name, logoAt, look, page }`; `page` is null until the hospital is verified, and while it is offline. */
export const getSite = (slug) => client.get(`/sites/${encodeURIComponent(slug)}`).then((data) => data.site)

/** `at` is when it was put there, so that a new picture is not mistaken for the old one. */
export const siteLogoUrl = (slug, at) => `${API_BASE_URL}/sites/${encodeURIComponent(slug)}/logo?at=${encodeURIComponent(at)}`
export const siteCoverUrl = (slug, at) => `${API_BASE_URL}/sites/${encodeURIComponent(slug)}/cover?at=${encodeURIComponent(at)}`

/** Where a web page comes from. `path` stands in front of the addresses of its pages. */
const sourceOf = (key, path, at, urls) => ({
  key,
  path,
  readPage: (slug) => client.get(`${at}/pages/${encodeURIComponent(slug)}`).then((data) => data.page),
  /** `{ posts, hasOlder }`, the latest on page 1. */
  readNews: (page) => client.get(`${at}/news`, { params: { page } }),
  readPost: (slug) => client.get(`${at}/news/${encodeURIComponent(slug)}`).then((data) => data.post),
  ...urls,
})

const site = `/sites/${encodeURIComponent(SITE_SLUG)}`
export const PUBLIC_SITE = sourceOf('public', '', site, {
  logoUrl: (at) => siteLogoUrl(SITE_SLUG, at),
  coverUrl: (at) => siteCoverUrl(SITE_SLUG, at),
  fileUrl: (key) => `${API_BASE_URL}${site}/files/${key}`,
  send: (values) => client.post(`${site}/messages`, values),
})

// What its admin writes on it

export const getWebsite = () => client.get('/hospital/website').then((data) => data.website)

export const saveWebsite = (values) => client.put('/hospital/website', values)

export const publishWebsite = ({ isPublished }) => client.patch('/hospital/website', { isPublished })

export const getWebsiteOverview = () => client.get('/hospital/website/overview').then((data) => data.overview)

export const saveLook = (values) => client.put('/hospital/website/look', values)

export const saveLinks = (values) => client.put('/hospital/website/links', values)

export const getWebsitePreview = () => client.get('/hospital/website/preview').then((data) => data.site)

export const saveCover = async (file) => client.put('/hospital/website/cover', toBody({ file: await shrinkCover(file) }))

export const removeCover = () => client.delete('/hospital/website/cover')

export const coverUrl = (at) => `${API_BASE_URL}/hospital/website/cover?at=${encodeURIComponent(at)}`

/** A picture or file from the library, by its `key`. */
export const fileUrl = (key) => `${API_BASE_URL}/hospital/website/files/${key}`

/** The page for its admin, with its drafts, online or not. Nothing can be sent from it. */
export const PREVIEW_SITE = sourceOf('preview', ROUTES.WEBSITE_PREVIEW, '/hospital/website/preview', { logoUrl, coverUrl, fileUrl, send: null })

// Pages, news, files and messages

export const getPages = () => client.get('/hospital/website/pages')
export const getPage = (id) => client.get(`/hospital/website/pages/${id}`).then((data) => data.page)
export const addPage = (values) => client.post('/hospital/website/pages', values)
export const addStarters = (keys) => client.post('/hospital/website/pages/starters', { keys })
export const savePage = ({ id, ...values }) => client.put(`/hospital/website/pages/${id}`, values)
export const publishPage = (id) => client.post(`/hospital/website/pages/${id}/publish`)
export const unpublishPage = (id) => client.post(`/hospital/website/pages/${id}/unpublish`)
export const restorePage = ({ id, versionId }) => client.post(`/hospital/website/pages/${id}/restore`, { versionId })
export const removePage = ({ id }) => client.delete(`/hospital/website/pages/${id}`)

export const getPosts = (params) => client.get('/hospital/website/posts', { params })
export const getPost = (id) => client.get(`/hospital/website/posts/${id}`).then((data) => data.post)
export const savePost = ({ id, ...values }) => (id ? client.put(`/hospital/website/posts/${id}`, values) : client.post('/hospital/website/posts', values))
export const removePost = ({ id }) => client.delete(`/hospital/website/posts/${id}`)

export const getFiles = () => client.get('/hospital/website/files').then((data) => data.files)
/** A picture is made small enough first; a PDF goes as it is. */
export const addFile = async ({ file, ...values }) => client.post('/hospital/website/files', toBody({ ...values, file: file.type === 'application/pdf' ? file : await shrinkSitePicture(file) }))
export const saveFile = ({ id, ...values }) => client.put(`/hospital/website/files/${id}`, values)
export const removeFile = ({ id }) => client.delete(`/hospital/website/files/${id}`)

export const getMessages = (params) => client.get('/hospital/website/messages', { params })
export const answerMessage = ({ id, isAnswered }) => client.patch(`/hospital/website/messages/${id}`, { isAnswered })
export const removeMessage = ({ id }) => client.delete(`/hospital/website/messages/${id}`)

/** The two lists on the page, "faqs" and "testimonials". Every change answers with the whole list. */
export const websiteListApi = (name) => {
  const path = `/hospital/website/${name}`
  return {
    list: () => client.get(path).then((data) => data.entries),
    add: (values) => client.post(path, values),
    edit: ({ id, ...values }) => client.put(`${path}/${id}`, values),
    show: ({ id, isActive }) => client.patch(`${path}/${id}`, { isActive }),
    remove: ({ id }) => client.delete(`${path}/${id}`),
    order: (ids) => client.put(`${path}/order`, { ids }),
  }
}
