CREATE TABLE organization (
	organization_id SERIAL PRIMARY KEY,
	name VARCHAR(150) NOT NULL,
	description TEXT NOT NULL,
	contact_email VARCHAR(255) NOT NULL,
	logo_filename VARCHAR (255) NOT NULL
)

INSERT INTO organization (name, description, contact_email, logo_filename) 
VALUES
    ('BrightFuture Builders', 'A nonprofit focused on improving community infrastructure through sustainable construction projects.', 'info@brightfuturebuilders.org', 'brightfuture-logo.png'),
    ('GreenHarvest Growers', 'An urban farming collective promoting food sustainability and education in local neighborhoods.', 'contact@greenharvest.org', 'greenharvest-logo.png'),
	('UnityServe Volunteers', ' A volunteer coordination group supporting local charities and service initiatives.', 'hello@unityserve.org', 'unityserve-logo.png');

CREATE TABLE serviceProjects (
	project_id SERIAL PRIMARY KEY,
	title VARCHAR(150) NOT NULL,
	description TEXT NOT NULL,
	location VARCHAR (200) NOT NULL,
	start_date DATE NOT NULL,
	organizations_id INTEGER NOT NULL,
	
	FOREIGN KEY (organizations_id) REFERENCES organization (organization_id)
);	

INSERT INTO serviceProjects (title, description, location, start_date, organizations_id)
VALUES 
--BrightFuture Builders (id:1)
 ('Community School Renovation',
 'Renovating classrooms and improving school facilities for children in underserved communities.',
 'Quito, Ecuador', '2026-11-15', 1),

 ('Safe Housing Initiative',
 'Building affordable and safe housing for low-income families.',
 'Guayaquil, Ecuador', '2026-11-20', 1),

('Community Park Construction',
 'Creating public parks and recreational spaces for families and children.',
 'Cuenca, Ecuador', '2026-11-25', 1),

('Clean Water Infrastructure',
 'Installing sustainable water systems to improve access to clean drinking water.',
 'Loja, Ecuador', '2026-12-01', 1),

('Accessible Community Centers',
 'Constructing accessible community centers for educational and social activities.',
 'Ambato, Ecuador', '2026-12-05', 1),

-- GreenHarvest Growers (ID: 2)
('Urban Community Garden',
 'Creating community gardens where residents can grow fresh fruits and vegetables.',
 'Quito, Ecuador', '2026-11-16', 2),

('School Gardening Program',
 'Teaching students how to grow food and understand sustainable agriculture.',
 'Guayaquil, Ecuador', '2026-11-22', 2),

('Neighborhood Composting Project',
 'Promoting composting practices to reduce household organic waste.',
 'Cuenca, Ecuador', '2026-11-28', 2),

('Fresh Food Distribution',
 'Growing and distributing fresh produce to families in need.',
 'Loja, Ecuador', '2026-12-03', 2),

('Urban Farming Workshops',
 'Organizing workshops to teach residents about sustainable farming techniques.',
 'Ambato, Ecuador', '2026-12-08', 2),

-- UnityServe Volunteers (ID: 3)
('Community Food Drive',
 'Collecting and distributing food donations to families experiencing financial difficulties.',
 'Quito, Ecuador', '2026-11-18', 3),

('Elderly Support Program',
 'Organizing volunteers to assist elderly residents with daily activities and companionship.',
 'Guayaquil, Ecuador', '2026-11-24', 3),

('Neighborhood Cleanup Day',
 'Coordinating volunteers to clean public spaces and promote environmental awareness.',
 'Cuenca, Ecuador', '2026-11-30', 3),

('Children''s Education Support',
 'Providing tutoring and educational resources to children from underserved communities.',
 'Loja, Ecuador', '2026-12-06', 3),

('Disaster Relief Volunteers',
 'Coordinating volunteers to provide essential supplies and support to communities affected by natural disasters.',
 'Ambato, Ecuador', '2026-12-10', 3);


CREATE TABLE categories (
	category_id SERIAL PRIMARY KEY,
	category_name VARCHAR (100) NOT NULL
);

INSERT INTO categories (category_name)
VALUES 
	('Environmental'),
	('Educational'),
	('Community Service'),
	('Health and Wellness');


--SELECT * FROM categories;

CREATE TABLE project_categories (
	project_id INTEGER NOT NULL,
	category_id INTEGER NOT NULL,

	PRIMARY KEY (project_id, category_id), --Composite primary key
	FOREIGN KEY (project_id) REFERENCES serviceProjects (project_id),
	FOREIGN KEY (category_id) REFERENCES categories (category_id)
);

INSERT INTO project_categories (project_id, category_id)
VALUES
    (1, 2), (1, 3),
    (2, 3), (2, 4),
    (3, 1), (3, 3),
    (4, 1), (4, 4),
    (5, 3), (5, 4),
    (6, 1), (6, 3),
    (7, 1), (7, 2),
    (8, 1), (8, 3),
    (9, 4), (9, 3),
    (10, 1), (10, 2),
    (11, 3), (11, 4),
    (12, 4), (12, 3),
    (13, 1), (13, 3),
    (14, 2), (14, 3),
    (15, 3), (15, 4);

CREATE TABLE roles(
	role_id SERIAL PRIMARY KEY,
	role_name VARCHAR(50) UNIQUE NOT NULL,
	role_description TEXT 
);

INSERT INTO roles (role_name, role_description)
VALUES 
	('user', 'Standard user with basic access'),
	('admin', 'Administrator with full system access');

CREATE TABLE users (
	user_id SERIAL PRIMARY KEY,
	name VARCHAR(100) NOT NULL,
	email VARCHAR(100) UNIQUE NOT NULL,
	password_hash VARCHAR(255) NOT NULL,
	role_id INTEGER REFERENCES roles (role_id),
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (name, email, password_hash, role_id)
VALUES
	('John Wick', 'johnw@gmail.com', 'placeholder_hash', 2);

SELECT u.user_id, u.name, u.email, r.role_name, r.role_description
FROM users u
JOIN roles r ON u.role_id = r.role_id;

DELETE FROM users WHERE email = 'johnw@gmail.com';
SELECT * FROM users;

UPDATE users SET role_id = (SELECT role_id FROM roles WHERE role_name = 'admin') WHERE email = 'admin@example.com';


CREATE TABLE volunteers (
	project_id INTEGER NOT NULL,
	user_id INTEGER NOT NULL,
	PRIMARY KEY (project_id, user_id),
	FOREIGN KEY (project_id) REFERENCES serviceProjects (project_id),
	FOREIGN KEY (user_id) REFERENCES users (user_id)
);