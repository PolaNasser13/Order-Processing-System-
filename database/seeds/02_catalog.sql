INSERT INTO Publishers (PublisherID, PublisherName, Address, Phone)
VALUES
    (1, 'Alexandria Press', '14 Corniche Rd, Alexandria', '0348001001'),
    (2, 'Nile Academic House', '22 Tahrir Sq, Cairo', '0227902002'),
    (3, 'Mediterranean Books', '8 Stanley Bay, Alexandria', '0354003003'),
    (4, 'Cairo Heritage Press', '55 Zamalek St, Cairo', '0227304004'),
    (5, 'Red Sea Editions', '19 Sheraton Rd, Hurghada', '0653405005');

INSERT INTO Authors (AuthorID, AuthorName)
VALUES
    (1, 'Tarek El-Masry'),
    (2, 'Laila Hassan'),
    (3, 'Karim Mansour'),
    (4, 'Nora Farid'),
    (5, 'Samir Nabil'),
    (6, 'Dalia Youssef'),
    (7, 'Hany Shawky'),
    (8, 'Mona Adel'),
    (9, 'Yasser Ibrahim'),
    (10, 'Rana Kamal'),
    (11, 'Basem Fouad'),
    (12, 'Heba Samir'),
    (13, 'Adel Zaki'),
    (14, 'Salma Lotfy'),
    (15, 'Omar Sherif'),
    (16, 'Nadia Tarek'),
    (17, 'Ziad Ramy'),
    (18, 'Farida Soliman'),
    (19, 'Hossam Badr'),
    (20, 'Dina Magdy');

INSERT INTO Books
    (ISBN, Title, PublisherID, PublicationYear, Price, Category, StockQuantity, Threshold, CoverImage)
VALUES
    ('9780134685991', 'Effective Systems', 1, 2019, 200.00, 'Science', 20, 5, NULL),
    ('9780132350884', 'Clean Foundations', 2, 2018, 150.00, 'Science', 2, 5, NULL),
    ('9780262033848', 'Algorithm Notes', 1, 2021, 250.00, 'Science', 6, 5, NULL),
    ('9780131103627', 'C Language Primer', 2, 1988, 100.00, 'Science', 5, 5, NULL),
    ('9780321125217', 'Domain Models', 3, 2020, 180.00, 'Science', 0, 3, NULL),
    ('9780500203798', 'History of Painting', 4, 2017, 120.00, 'Art', 15, 5, NULL),
    ('9780500239513', 'Modern Sculpture', 3, 2020, 160.00, 'Art', 3, 6, NULL),
    ('9780500288368', 'Color Theory Guide', 4, 2022, 90.00, 'Art', 12, 4, NULL),
    ('9780500291726', 'Alexandria Architecture', 1, 2023, 140.00, 'Art', 8, 4, NULL),
    ('9780500296011', 'Calligraphy Craft', 4, 2016, 75.50, 'Art', 4, 4, NULL),
    ('9780140449136', 'World Sacred Texts', 4, 2015, 110.00, 'Religion', 18, 5, NULL),
    ('9780140449266', 'Comparative Faiths', 2, 2019, 130.00, 'Religion', 10, 5, NULL),
    ('9780141199139', 'Ethics and Tradition', 4, 2018, 80.00, 'Religion', 14, 3, NULL),
    ('9780142437230', 'Stories of Wisdom', 3, 2021, 95.00, 'Religion', 6, 5, NULL),
    ('9780143039433', 'Desert Monasteries', 5, 2022, 125.00, 'Religion', 9, 3, NULL),
    ('9780192804495', 'Ancient Egypt Survey', 4, 2014, 140.00, 'History', 16, 5, NULL),
    ('9780195157376', 'Hellenistic Alexandria', 1, 2020, 170.00, 'History', 11, 4, NULL),
    ('9780198800255', 'Medieval Trade Routes', 5, 2019, 150.00, 'History', 2, 4, NULL),
    ('9780199535675', 'Ottoman Mediterranean', 4, 2017, 135.00, 'History', 13, 5, NULL),
    ('9780199672387', 'Modern Nile Valley', 2, 2023, 160.00, 'History', 7, 3, NULL),
    ('9780307277671', 'Atlas of Africa', 5, 2021, 200.00, 'Geography', 0, 1, NULL),
    ('9780307387899', 'Red Sea Coastlines', 5, 2022, 100.00, 'Geography', 15, 4, NULL),
    ('9780307454546', 'Delta Cartography', 1, 2020, 125.00, 'Geography', 9, 5, NULL),
    ('9780307947727', 'Sahara Expeditions', 5, 2018, 115.00, 'Geography', 12, 4, NULL),
    ('9780316769488', 'Urban Alexandria Maps', 3, 2024, 130.00, 'Geography', 10, 5, NULL);

INSERT INTO Book_Authors (ISBN, AuthorID)
VALUES
    ('9780134685991', 1),
    ('9780134685991', 2),
    ('9780134685991', 3),
    ('9780132350884', 4),
    ('9780262033848', 4),
    ('9780262033848', 5),
    ('9780262033848', 6),
    ('9780131103627', 7),
    ('9780321125217', 8),
    ('9780500203798', 9),
    ('9780500239513', 7),
    ('9780500239513', 8),
    ('9780500288368', 10),
    ('9780500291726', 11),
    ('9780500296011', 12),
    ('9780140449136', 13),
    ('9780140449266', 14),
    ('9780141199139', 15),
    ('9780142437230', 16),
    ('9780143039433', 17),
    ('9780192804495', 18),
    ('9780195157376', 13),
    ('9780195157376', 14),
    ('9780198800255', 19),
    ('9780199535675', 20),
    ('9780199672387', 1),
    ('9780307277671', 2),
    ('9780307387899', 3),
    ('9780307454546', 5),
    ('9780307947727', 6),
    ('9780316769488', 9);

INSERT INTO Publisher_Orders (PublisherOrderID, ISBN, Quantity, OrderDate, Status, ConfirmedAt)
VALUES
    (1, '9780132350884', 10, DATE_SUB(NOW(), INTERVAL 45 DAY), 'Confirmed', DATE_SUB(NOW(), INTERVAL 40 DAY)),
    (2, '9780132350884', 10, DATE_SUB(NOW(), INTERVAL 8 DAY), 'Pending', NULL),
    (3, '9780500239513', 10, DATE_SUB(NOW(), INTERVAL 6 DAY), 'Pending', NULL),
    (4, '9780198800255', 10, DATE_SUB(NOW(), INTERVAL 4 DAY), 'Pending', NULL),
    (5, '9780321125217', 10, DATE_SUB(NOW(), INTERVAL 60 DAY), 'Confirmed', DATE_SUB(NOW(), INTERVAL 55 DAY)),
    (6, '9780307277671', 10, DATE_SUB(NOW(), INTERVAL 50 DAY), 'Confirmed', DATE_SUB(NOW(), INTERVAL 47 DAY));
