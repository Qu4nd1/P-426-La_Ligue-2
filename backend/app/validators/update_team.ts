import vine from '@vinejs/vine'

export const updateTeamValidator = vine.create({
	name: vine.string().minLength(3).maxLength(100).optional(),
	tag: vine.string().minLength(2).maxLength(10).optional(),
	description: vine.string().optional(),
	logoUrl: vine.string().maxLength(500).optional()
})