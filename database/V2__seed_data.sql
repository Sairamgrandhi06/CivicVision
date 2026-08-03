-- V2__seed_data.sql
INSERT INTO departments (id, code, name, description, contact_email) VALUES
(1, 'ROADS', 'Roads & Transport Department', 'Potholes, road damage and street surface maintenance', 'roads@civicvision.gov'),
(2, 'WATER', 'Water Supply & Sewerage Department', 'Water leaks, pipe bursts and clean water supply', 'water@civicvision.gov'),
(3, 'LIGHTING', 'Street Lighting Department', 'Broken streetlights, electrical issues and power poles', 'lighting@civicvision.gov'),
(4, 'SANITATION', 'Solid Waste & Sanitation Department', 'Garbage accumulation, dump clearance and street sweeping', 'sanitation@civicvision.gov'),
(5, 'DRAINAGE', 'Drainage & Flood Control Department', 'Open drains, stormwater blockages and flooding', 'drainage@civicvision.gov')
ON CONFLICT (id) DO NOTHING;

INSERT INTO wards (id, ward_number, ward_name) VALUES
(1, 101, 'Downtown Central'),
(2, 102, 'Northside Heights'),
(3, 103, 'Eastside Industrial'),
(4, 104, 'Westside Suburbs')
ON CONFLICT (id) DO NOTHING;
