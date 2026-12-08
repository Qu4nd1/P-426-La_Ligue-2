import vine from '@vinejs/vine'

export const createTeamInvitationValidator = vine.compile(
  vine.object({
    username: vine.string().trim().minLength(2).maxLength(100),
  })
)
