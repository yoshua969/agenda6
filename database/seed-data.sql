-- Insertar usuario administrador
INSERT OR IGNORE INTO users (name, email, password, role) VALUES ('Administrador', 'admin@bookingmap.cl', '$2a$10$example.hash.for.admin123', 'admin');

-- Insertar negocios de ejemplo
INSERT OR IGNORE INTO businesses (name, category, type, business_type, lat, lng, address, phone, hours, services) VALUES
('Barbería El Corte Providencia', 'beauty', 'bookable', 'pyme', -33.4489, -70.6693, 'Av. Providencia 1234, Providencia, Santiago, Chile', '+56 9 1234 5678', 'Lun-Sáb: 9:00-19:00', '["Corte de cabello", "Barba", "Peinado", "Tratamiento capilar"]'),
('Centro de Estética Bella Las Condes', 'beauty', 'bookable', 'pyme', -33.4378, -70.6504, 'Av. Las Condes 5678, Las Condes, Santiago, Chile', '+56 9 8765 4321', 'Lun-Vie: 10:00-20:00, Sáb: 9:00-18:00', '["Facial", "Manicure", "Pedicure", "Masajes", "Depilación"]'),
('Supermercado Líder Las Condes', 'shopping', 'info-only', 'pyme', -33.4569, -70.6483, 'Av. Apoquindo 9876, Las Condes, Santiago, Chile', '+56 2 2345 6789', 'Todos los días: 8:00-22:00', NULL),
('Taller Mecánico Express Ñuñoa', 'automotive', 'bookable', 'pyme', -33.4734, -70.6412, 'Av. Vicuña Mackenna 3456, Ñuñoa, Santiago, Chile', '+56 9 5555 1234', 'Lun-Vie: 8:00-18:00, Sáb: 8:00-13:00', '["Mantención", "Reparaciones", "Cambio de aceite", "Revisión técnica", "Alineación"]'),
('Farmacia Ahumada Providencia', 'health', 'info-only', 'pyme', -33.4412, -70.6734, 'Av. Providencia 2468, Providencia, Santiago, Chile', '+56 2 3456 7890', '24 horas', NULL),
('Restaurante Sabores Vitacura', 'food', 'info-only', 'pyme', -33.4256, -70.6044, 'Av. Vitacura 1357, Vitacura, Santiago, Chile', '+56 2 4567 8901', 'Mar-Dom: 12:00-23:00', NULL);

-- Insertar horarios para negocios bookables
INSERT OR IGNORE INTO business_schedules (business_id, day_of_week, is_open, open_time, close_time) VALUES
(1, 'Monday', 1, '09:00', '19:00'),
(1, 'Tuesday', 1, '09:00', '19:00'),
(1, 'Wednesday', 1, '09:00', '19:00'),
(1, 'Thursday', 1, '09:00', '19:00'),
(1, 'Friday', 1, '09:00', '19:00'),
(1, 'Saturday', 1, '09:00', '19:00'),
(2, 'Monday', 1, '10:00', '20:00'),
(2, 'Tuesday', 1, '10:00', '20:00'),
(2, 'Wednesday', 1, '10:00', '20:00'),
(2, 'Thursday', 1, '10:00', '20:00'),
(2, 'Friday', 1, '10:00', '20:00'),
(2, 'Saturday', 1, '09:00', '18:00'),
(4, 'Monday', 1, '08:00', '18:00'),
(4, 'Tuesday', 1, '08:00', '18:00'),
(4, 'Wednesday', 1, '08:00', '18:00'),
(4, 'Thursday', 1, '08:00', '18:00'),
(4, 'Friday', 1, '08:00', '18:00'),
(4, 'Saturday', 1, '08:00', '13:00');
