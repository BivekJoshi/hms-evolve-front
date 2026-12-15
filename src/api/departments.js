import client from './client.js'

export const listDepartments = () => client.get('/hospital/departments').then((data) => data.departments)

export const createDepartment = (values) => client.post('/hospital/departments', values)

export const updateDepartment = ({ id, ...values }) => client.patch(`/hospital/departments/${id}`, values)
