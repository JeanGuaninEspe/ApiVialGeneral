require('dotenv/config');
const { hash } = require('bcryptjs');
const { PrismaMssql } = require('@prisma/adapter-mssql');
const { PrismaClient } = require('../dist/generated/prisma/client.js');

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
	throw new Error('DATABASE_URL es requerido');
}

const adapter = new PrismaMssql(connectionString);
const prisma = new PrismaClient({ adapter });

function normalize(value) {
	return value.trim().toLowerCase();
}

function buildUsernameFromName(fullName) {
	const tokens = fullName
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.split(/\s+/)
		.map((part) => part.replace(/[^a-z]/g, ''))
		.filter((part) => part.length > 0);

	if (tokens.length < 2) {
		return 'admin';
	}

	const surnameIndex = tokens.length >= 4 ? tokens.length - 2 : tokens.length - 1;
	const surname = tokens[surnameIndex];
	const givenNames = tokens.slice(0, surnameIndex);
	const initials = givenNames.map((name) => name[0]).join('');
	const base = `${initials}${surname}`.replace(/[^a-z0-9]/g, '');

	return base.length >= 3 ? base : 'admin';
}

async function resolveUniqueUsername(baseUsername, email) {
	let candidate = normalize(baseUsername);
	let suffix = 1;

	for (;;) {
		const existing = await prisma.usuario.findFirst({
			where: { username: candidate },
			select: { correo: true },
		});

		if (!existing || normalize(existing.correo) === normalize(email)) {
			return candidate;
		}

		candidate = `${baseUsername}${suffix}`;
		suffix += 1;
	}
}

async function main() {
	const fullName = process.env.ADMIN_FULL_NAME || 'Administrador Sistema';
	const email = normalize(process.env.ADMIN_EMAIL || 'admin@local.test');
	const password = process.env.ADMIN_PASSWORD || 'Admin12345';
	const desiredUsername = process.env.ADMIN_USERNAME || buildUsernameFromName(fullName);

	const username = await resolveUniqueUsername(desiredUsername, email);
	const passwordHash = await hash(password, 10);

	const savedAdmin = await prisma.usuario.upsert({
		where: { correo: email },
		create: {
			nombre: fullName,
			correo: email,
			username,
			passwordHash,
			rol: 'ADMIN',
			activo: true,
		},
		update: {
			nombre: fullName,
			username,
			passwordHash,
			rol: 'ADMIN',
			activo: true,
		},
		select: {
			id: true,
			correo: true,
			username: true,
			rol: true,
		},
	});

	console.log('Admin seed completado:', savedAdmin);
}

main()
	.catch((error) => {
		console.error('Error en seed de admin:', error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
