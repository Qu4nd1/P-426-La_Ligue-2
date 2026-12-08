import { apiClient } from '@/services/api'

export interface Team {
  id: number
  name: string
  tag: string
  description?: string | null
  logoUrl?: string | null
  captainId: number | null
  createdAt?: string
  teamMembers?: { userId: number; leftAt?: string | null }[]
  tournamentEntries?: { id: number; status?: string | null; tournament?: { id: number; name: string } }[]
  captain?: { id: number; username?: string; fullName?: string } | null
}

export interface CreateTeamPayload {
  name: string
  tag: string
  description?: string
  logoUrl?: string
}

function unwrapList<T>(raw: unknown): T[] {
  let data = raw
  for (let i = 0; i < 3; i++) {
    if (Array.isArray(data)) return data as T[]
    if (data !== null && typeof data === 'object' && 'data' in data) {
      data = (data as { data: unknown }).data
    } else break
  }
  throw new Error('Format de réponse inattendu pour la liste des équipes.')
}

function unwrapItem<T>(raw: unknown): T {
  if (raw !== null && typeof raw === 'object' && 'data' in raw) {
    return (raw as { data: T }).data
  }
  return raw as T
}

export async function listTeams(): Promise<Team[]> {
  const response = await apiClient.get('/teams')
  return unwrapList<Team>(response.data)
}

export async function createTeam(payload: CreateTeamPayload): Promise<Team> {
  const response = await apiClient.post('/teams', payload, {
    headers: { 'X-Requires-Auth': 'true' },
  })
  return unwrapItem<Team>(response.data)
}

// Nécessite la route backend POST /teams/:teamId/invitations.
// Le serveur résout le pseudo et vérifie que le demandeur est capitaine.
export async function inviteTeamMember(teamId: number, username: string): Promise<void> {
  await apiClient.post(`/teams/${teamId}/invitations`,
    { username },
    { headers: { 'X-Requires-Auth': 'true' } }
  )
}

// DELETE /teams/:id : le backend doit confirmer que l'utilisateur est capitaine.
export async function deleteTeam(teamId: number): Promise<void> {
  await apiClient.delete(`/teams/${teamId}`, {
    headers: { 'X-Requires-Auth': 'true' },
  })
}

export interface TeamInvitation {
  id: number
  teamId: number
  userId: number
  invitedBy: number
  status: 'pending' | 'accepted' | 'declined' | 'cancelled'
  createdAt?: string
  team?: { id: number; name: string; tag?: string; logoUrl?: string | null }
}

export async function listReceivedInvitations(): Promise<TeamInvitation[]> {
  const response = await apiClient.get('/account/invitations', {
    headers: { 'X-Requires-Auth': 'true' },
  })
  return unwrapList<TeamInvitation>(response.data)
}

export async function acceptTeamInvitation(id: number): Promise<void> {
  await apiClient.patch(`/account/invitations/${id}/accept`, {}, {
    headers: { 'X-Requires-Auth': 'true' },
  })
}

export async function declineTeamInvitation(id: number): Promise<void> {
  await apiClient.patch(`/account/invitations/${id}/decline`, {}, {
    headers: { 'X-Requires-Auth': 'true' },
  })
}

export async function listSentInvitations(teamId: number): Promise<TeamInvitation[]> {
  const response = await apiClient.get(`/teams/${teamId}/invitations`, {
    headers: { 'X-Requires-Auth': 'true' },
  })
  return unwrapList<TeamInvitation>(response.data)
}

export async function cancelTeamInvitation(teamId: number, invitationId: number): Promise<void> {
  await apiClient.delete(`/teams/${teamId}/invitations/${invitationId}`, {
    headers: { 'X-Requires-Auth': 'true' },
  })
}

export async function leaveTeam(teamId: number): Promise<void> {
  await apiClient.delete(`/teams/${teamId}/members/me`, { headers: { 'X-Requires-Auth': 'true' } })
}
