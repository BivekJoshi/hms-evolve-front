import client from './client.js'

/** The next token not called yet. A doctor calls their own; the desk names the doctor. */
export const callNext = (values) => client.post('/hospital/appointments/call-next', values)

/** Open to anyone with the code: tokens and rooms, no names. */
export const getBoard = (code) => client.get(`/board/${encodeURIComponent(code)}`).then((data) => data.board)

export const getWaitingRoom = () => client.get('/hospital/waiting-room').then((data) => data.waitingRoom)

/** Turns the screen on, or gives it a new address. */
export const turnOnBoard = () => client.post('/hospital/waiting-room')
export const turnOffBoard = () => client.delete('/hospital/waiting-room')
