import * as auth from './auth'
import * as users from './users'
import * as meetings from './meetings'
import * as meetingUsers from './meeting-users'
import * as actionTypes from './action-types'
import * as customActionTypes from './custom-action-types'
import * as actionResults from './action-results'

export const authApi = {
  login: auth.login,
  logout: auth.logout,
  me: auth.me,
}

export const usersApi = {
  list: users.listUsers,
  get: users.getUser,
  create: users.createUser,
  update: users.updateUser,
  delete: users.deleteUser,
}

export const meetingsApi = {
  list: meetings.listMeetings,
  get: meetings.getMeeting,
  create: meetings.createMeeting,
  update: meetings.updateMeeting,
  delete: meetings.deleteMeeting,
}

export const meetingUsersApi = {
  list: meetingUsers.listMeetingUsers,
  get: meetingUsers.getMeetingUser,
  listForMeeting: meetingUsers.listParticipants,
  add: meetingUsers.addMeetingUser,
  update: meetingUsers.updateMeetingUser,
  delete: meetingUsers.deleteMeetingUser,
}

export const actionTypesApi = {
  list: actionTypes.listActionTypes,
  get: actionTypes.getActionType,
  create: actionTypes.createActionType,
  update: actionTypes.updateActionType,
  delete: actionTypes.deleteActionType,
}

export const customActionTypesApi = {
  list: customActionTypes.listCustomActionTypes,
  get: customActionTypes.getCustomActionType,
  create: customActionTypes.createCustomActionType,
  update: customActionTypes.updateCustomActionType,
  delete: customActionTypes.deleteCustomActionType,
}

export const actionResultsApi = {
  list: actionResults.listActionResults,
  get: actionResults.getActionResult,
  listForMeeting: actionResults.listResultsForMeeting,
  run: actionResults.runAction,
  update: actionResults.updateActionResult,
  delete: actionResults.deleteActionResult,
}

export { ApiError } from './errors'
export { httpClient } from './client'
