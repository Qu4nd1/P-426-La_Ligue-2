import vine from '@vinejs/vine'

export const teamValidator = vine.create({
	name: vine.string().minLength(3).maxLength(100),
	tag: vine.string().minLength(2).maxLength(10),
	description: vine.string().optional(),
	logoUrl: vine.string().maxLength(500).optional()
})