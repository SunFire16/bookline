USE bookline_db;

INSERT INTO users (name,email,password_hash,role) VALUES
('Dueño Barber','dueno@barber.com','$2a$10$8p5o3xgD3qE5Dq9y8y4Vfu6m9qX9J5FQnF2Xw1mWm3eG.2o9mQn8e','owner'); -- hash ficticio

INSERT INTO businesses (name,type,owner_user_id,phone,address,plan) VALUES
('Barbería La Ceiba','barber',1,'+50412345678','Barrio tal, La Ceiba','pro');

INSERT INTO employees (business_id,name,specialty,active) VALUES
(1,'Carlos','Barbero',1);

INSERT INTO services (business_id,name,price,duration_min,description,active,is_practice,practice_partner) VALUES
(1,'Corte clásico',120.00,30,'Corte estándar',1,0,NULL),
(1,'Corte práctica',0.00,45,'Atendido por practicante supervisado',1,1,'Academia X');

INSERT INTO schedules (business_id,employee_id,weekday,start_time,end_time) VALUES
(1,1,1,'09:00:00','17:00:00'),
(1,1,2,'09:00:00','17:00:00'),
(1,1,3,'09:00:00','17:00:00'),
(1,1,4,'09:00:00','17:00:00'),
(1,1,5,'09:00:00','17:00:00');
