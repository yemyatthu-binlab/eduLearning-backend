-- Insert Admin Users
INSERT INTO "AdminUser" (
  "email", "password", "name", "role", "status", "createdAt", "updatedAt"
)
VALUES 
('admin1@example.com', '$2b$10$xScFWryb9.oqqoB18M3R8.DxX.3fg.Cj8d7YHy4mGDUlA4IxaLqDa', 'Alice Admin', 'ADMIN', 'ACTIVE', NOW(), NOW()),
('admin2@example.com', '$2b$10$xScFWryb9.oqqoB18M3R8.DxX.3fg.Cj8d7YHy4mGDUlA4IxaLqDa', 'Bob', 'CREATOR', 'ACTIVE', NOW(), NOW()),
('admin3@example.com', '$2b$10$xScFWryb9.oqqoB18M3R8.DxX.3fg.Cj8d7YHy4mGDUlA4IxaLqDa', 'Charlie', 'CREATOR','ACTIVE', NOW(), NOW()),
('admin4@example.com', '$2b$10$xScFWryb9.oqqoB18M3R8.DxX.3fg.Cj8d7YHy4mGDUlA4IxaLqDa', 'Dana', 'CREATOR', 'ACTIVE', NOW(), NOW()),
('admin5@example.com', '$2b$10$xScFWryb9.oqqoB18M3R8.DxX.3fg.Cj8d7YHy4mGDUlA4IxaLqDa', 'Evan', 'CREATOR','ACTIVE',  NOW(), NOW());

-- Insert Users
INSERT INTO "User" (
  "email", "name", "username", "password", "role", "status", "errorLoginCount", "randToken", "createdAt", "updatedAt"
)
VALUES 
('user1@example.com', 'User One', 'userone', '$2b$10$xScFWryb9.oqqoB18M3R8.DxX.3fg.Cj8d7YHy4mGDUlA4IxaLqDa', 'USER', 'ACTIVE', 0, 'token123abc', NOW(), NOW()),
('user2@example.com', 'User Two', 'usertwo', '$2b$10$xScFWryb9.oqqoB18M3R8.DxX.3fg.Cj8d7YHy4mGDUlA4IxaLqDa', 'USER', 'INVITED', 1, 'token456def', NOW(), NOW()),
('user3@example.com', 'User Three', 'userthree', '$2b$10$xScFWryb9.oqqoB18M3R8.DxX.3fg.Cj8d7YHy4mGDUlA4IxaLqDa', 'USER', 'ACTIVE', 0, 'token789ghi', NOW(), NOW()),
('user4@example.com', 'User Four', 'userfour', '$2b$10$xScFWryb9.oqqoB18M3R8.DxX.3fg.Cj8d7YHy4mGDUlA4IxaLqDa', 'USER', 'INVITED', 3, 'token101jkl', NOW(), NOW()),
('user5@example.com', 'User Five', 'userfive', '$2b$10$xScFWryb9.oqqoB18M3R8.DxX.3fg.Cj8d7YHy4mGDUlA4IxaLqDa', 'USER', 'ACTIVE', 0, 'token112mno', NOW(), NOW());



-- Get the first admin user ID (assuming 'Alice Admin' with id = 1)
INSERT INTO "Course" (
  "id", "title", "imageUrl", "progressPercent", "adminUserId", "createdAt", "updatedAt"
) VALUES
('4d41cf4a-fddb-491b-8333-5bd5b3dedb79', 'Course 1', 'https://example.com/image1.jpg', 0, 1, NOW(), NOW()),
('4d41cf4a-fddb-491b-8333-5bd5b3dedb78', 'Course 2', 'https://example.com/image2.jpg', 0, 1, NOW(), NOW()),
('4d41cf4a-fddb-491b-8333-5bd5b3dedb77', 'Course 3', 'https://example.com/image3.jpg', 0, 1, NOW(), NOW()),
('4d41cf4a-fddb-491b-8333-5bd5b3dedb76', 'Course 4', 'https://example.com/image4.jpg', 0, 1, NOW(), NOW()),
('4d41cf4a-fddb-491b-8333-5bd5b3dedb75', 'Course 5', 'https://example.com/image5.jpg', 0, 1, NOW(), NOW()),
('4d41cf4a-fddb-491b-8333-5bd5b3dedb74', 'Course 6', 'https://example.com/image6.jpg', 0, 1, NOW(), NOW()),
('4d41cf4a-fddb-491b-8333-5bd5b3dedb73', 'Course 7', 'https://example.com/image7.jpg', 0, 1, NOW(), NOW()),
('4d41cf4a-fddb-491b-8333-5bd5b3dedb72', 'Course 8', 'https://example.com/image8.jpg', 0, 1, NOW(), NOW()),
('4d41cf4a-fddb-491b-8333-5bd5b3dedb71', 'Course 9', 'https://example.com/image9.jpg', 0, 1, NOW(), NOW()),
('4d41cf4a-fddb-491b-8333-5bd5b3dedb70', 'Course 10', 'https://example.com/image10.jpg', 0, 1, NOW(), NOW());

-- Assign course 1 and 2 to user 1
INSERT INTO "UserCourse" VALUES (1, (SELECT id FROM "Course" ORDER BY createdAt LIMIT 1 OFFSET 0), NOW(), NOW());
INSERT INTO "UserCourse" VALUES (1, (SELECT id FROM "Course" ORDER BY createdAt LIMIT 1 OFFSET 1), NOW(), NOW());

-- Assign course 3 and 4 to user 2
INSERT INTO "UserCourse" VALUES (2, (SELECT id FROM "Course" ORDER BY createdAt LIMIT 1 OFFSET 2), NOW(), NOW());
INSERT INTO "UserCourse" VALUES (2, (SELECT id FROM "Course" ORDER BY createdAt LIMIT 1 OFFSET 3), NOW(), NOW());
