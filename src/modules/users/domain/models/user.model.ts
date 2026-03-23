export enum UserRole {
	ADMIN = 'ADMIN',
	USER = 'USER',
	FINANCIERO = 'FINANCIERO',
	SECRETARIA = 'SECRETARIA',
	GERENTE = 'GERENTE',
	JURIDICO = 'JURIDICO',
}

export type UserPrimitives = {
	id: string;
	fullName: string;
	username: string;
	email: string;
	passwordHash: string;
	role: UserRole;
	isActive: boolean;
	resetPasswordToken?: string | null;
	resetPasswordExpires?: Date | null;
	createdAt: Date;
	updatedAt: Date;
};

type CreateUserProps = {
	id: string;
	fullName: string;
	username: string;
	email: string;
	passwordHash: string;
	role?: UserRole;
};

type RehydrateUserProps = UserPrimitives;

export class User {
	private constructor(private props: UserPrimitives) {}

	static create(props: CreateUserProps): User {
		const now = new Date();

		return new User({
			id: User.ensureId(props.id),
			fullName: User.ensureFullName(props.fullName),
			username: User.ensureUsername(props.username),
			email: User.ensureEmail(props.email),
			passwordHash: User.ensurePasswordHash(props.passwordHash),
			role: props.role ?? UserRole.USER,
			isActive: true,
			createdAt: now,
			updatedAt: now,
		});
	}

	static rehydrate(props: RehydrateUserProps): User {
		const createdAt = User.ensureDate(props.createdAt, 'createdAt');
		const updatedAt = User.ensureDate(props.updatedAt, 'updatedAt');

		if (updatedAt.getTime() < createdAt.getTime()) {
			throw new Error('updatedAt no puede ser menor que createdAt');
		}

		return new User({
			id: User.ensureId(props.id),
			fullName: User.ensureFullName(props.fullName),
			username: User.ensureUsername(props.username),
			email: User.ensureEmail(props.email),
			passwordHash: User.ensurePasswordHash(props.passwordHash),
			role: User.ensureRole(props.role),
			isActive: Boolean(props.isActive),
			resetPasswordToken: props.resetPasswordToken,
			resetPasswordExpires: props.resetPasswordExpires ? new Date(props.resetPasswordExpires) : null,
			createdAt,
			updatedAt: updatedAt,
		});
	}

	get id(): string {
		return this.props.id;
	}

	get fullName(): string {
		return this.props.fullName;
	}

	get email(): string {
		return this.props.email;
	}

	get username(): string {
		return this.props.username;
	}

	get passwordHash(): string {
		return this.props.passwordHash;
	}

	get role(): UserRole {
		return this.props.role;
	}

	get isActive(): boolean {
		return this.props.isActive;
	}

	get resetPasswordToken(): string | null {
		return this.props.resetPasswordToken || null;
	}

	get resetPasswordExpires(): Date | null {
		return this.props.resetPasswordExpires || null;
	}

	get createdAt(): Date {
		return this.props.createdAt;
	}

	get updatedAt(): Date {
		return this.props.updatedAt;
	}

	changeName(fullName: string): void {
		this.props.fullName = User.ensureFullName(fullName);
		this.touch();
	}

	changeEmail(email: string): void {
		this.props.email = User.ensureEmail(email);
		this.touch();
	}

	changeUsername(username: string): void {
		this.props.username = User.ensureUsername(username);
		this.touch();
	}

	changeRole(role: UserRole): void {
		this.props.role = User.ensureRole(role);
		this.touch();
	}

	changePasswordHash(passwordHash: string): void {
		this.props.passwordHash = User.ensurePasswordHash(passwordHash);
		this.touch();
	}

	setResetPasswordToken(token: string, expires: Date): void {
		this.props.resetPasswordToken = token;
		this.props.resetPasswordExpires = expires;
		this.touch();
	}

	clearResetPasswordToken(): void {
		this.props.resetPasswordToken = null;
		this.props.resetPasswordExpires = null;
		this.touch();
	}

	activate(): void {
		if (this.props.isActive) {
			return;
		}

		this.props.isActive = true;
		this.touch();
	}

	deactivate(): void {
		if (!this.props.isActive) {
			return;
		}

		this.props.isActive = false;
		this.touch();
	}

	toPrimitives(): UserPrimitives {
		return {
			...this.props,
		};
	}

	private touch(): void {
		this.props.updatedAt = new Date();
	}

	private static ensureId(id: string): string {
		const value = id?.trim();

		if (!value) {
			throw new Error('El id del usuario es requerido');
		}

		return value;
	}

	private static ensureFullName(fullName: string): string {
		const value = fullName?.trim();

		if (!value || value.length < 2) {
			throw new Error('El nombre del usuario debe tener al menos 2 caracteres');
		}

		return value;
	}

	private static ensureEmail(email: string): string {
		const normalizedEmail = email?.trim().toLowerCase();

		if (!normalizedEmail) {
			throw new Error('El email del usuario es requerido');
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(normalizedEmail)) {
			throw new Error('El email del usuario no es válido');
		}

		return normalizedEmail;
	}

	private static ensureUsername(username: string): string {
		const normalizedUsername = username?.trim().toLowerCase();

		if (!normalizedUsername) {
			throw new Error('El username del usuario es requerido');
		}

		const usernameRegex = /^[a-z0-9]{3,30}$/;
		if (!usernameRegex.test(normalizedUsername)) {
			throw new Error('El username debe tener entre 3 y 30 caracteres alfanuméricos');
		}

		return normalizedUsername;
	}

	private static ensurePasswordHash(passwordHash: string): string {
		const value = passwordHash?.trim();

		if (!value) {
			throw new Error('El passwordHash del usuario es requerido');
		}

		return value;
	}

	private static ensureRole(role: UserRole): UserRole {
		if (!Object.values(UserRole).includes(role)) {
			throw new Error('El rol del usuario no es válido');
		}

		return role;
	}

	private static ensureDate(value: Date, fieldName: string): Date {
		if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
			throw new Error(`${fieldName} no es una fecha válida`);
		}

		return value;
	}
}
