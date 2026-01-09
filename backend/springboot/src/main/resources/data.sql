INSERT INTO users (id,name,email,password,role) VALUES (1,'Admin','admin@example.com','adminpass','admin');
INSERT INTO users (name,email,password,role) VALUES ('Institution','inst@example.com','instpass','institution');
INSERT INTO users (name,email,password,role) VALUES ('Student','student@example.com','studpass','student');

INSERT INTO scholarship (id,title,description,eligibility,amount,status) VALUES (1,'Merit Scholarship','For meritorious students','GPA>8','10000','active');

INSERT INTO application (student_id,scholarship_id,status,documents,submitted_at) VALUES (3,1,'submitted','{}',CURRENT_TIMESTAMP());
