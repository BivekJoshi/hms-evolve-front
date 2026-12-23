import client from './client.js'
import { toBody } from './formBody.js'

const at = '/hospital/lists'

export const getLists = () => client.get(at)
export const listImports = (params) => client.get(`${at}/imports`, { params })
export const getListFile = ({ key }) => client.get(`${at}/${key}/file`)
export const getEmptyFile = ({ key }) => client.get(`${at}/${key}/empty/file`)

/** `answers` are those to the questions of the check: `{ calendar: 'BS' }`. Checking saves nothing. */
export const checkList = ({ key, file, answers }) => client.post(`${at}/${key}/check`, toBody({ file, answers: JSON.stringify(answers) })).then((data) => data.result)
export const bringInList = ({ key, file, answers, leaveOut, requestKey }) =>
  client.post(`${at}/${key}`, toBody({ file, answers: JSON.stringify(answers), leaveOut: String(leaveOut), requestKey }))
