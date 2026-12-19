SET @dev_hash := '$2y$10$1JCBxCfjnFSSViMe1zudsOqmLbLiBR3sY0dVhULZ6IvPlU4FDIHHG';

INSERT INTO Users
    (UserID, Username, PasswordHash, FirstName, LastName, Email, Phone, ShippingAddress, Role, ProfileImage)
VALUES
    (1, 'admin_one', @dev_hash, 'Nadia', 'Mansour', 'admin1@alexbook.local', '01000000001', NULL, 'Admin', NULL),
    (2, 'admin_two', @dev_hash, 'Karim', 'Hassan', 'admin2@alexbook.local', '01000000002', NULL, 'Admin', NULL),
    (3, 'client_01', @dev_hash, 'Omar', 'Ali', 'client1@alexbook.local', '01100000001', '12 Stanley St, Alexandria', 'Client', NULL),
    (4, 'client_02', @dev_hash, 'Salma', 'Mahmoud', 'client2@alexbook.local', '01100000002', '45 Gleem Bay, Alexandria', 'Client', NULL),
    (5, 'client_03', @dev_hash, 'Youssef', 'Tarek', 'client3@alexbook.local', '01100000003', '8 Smouha Ave, Alexandria', 'Client', NULL),
    (6, 'client_04', @dev_hash, 'Mona', 'Adel', 'client4@alexbook.local', '01100000004', '21 Louran Rd, Alexandria', 'Client', NULL),
    (7, 'client_05', @dev_hash, 'Hossam', 'Nabil', 'client5@alexbook.local', '01100000005', '33 Sporting St, Alexandria', 'Client', NULL),
    (8, 'client_06', @dev_hash, 'Dina', 'Sherif', 'client6@alexbook.local', '01100000006', '9 Saba Pasha, Alexandria', 'Client', NULL),
    (9, 'client_07', @dev_hash, 'Tamer', 'Ibrahim', 'client7@alexbook.local', '01100000007', '17 Miami St, Alexandria', 'Client', NULL),
    (10, 'client_08', @dev_hash, 'Rania', 'Samir', 'client8@alexbook.local', '01100000008', '54 Sidi Gaber, Alexandria', 'Client', NULL);

UPDATE System_Settings
SET SettingValue = '1'
WHERE SettingKey = 'first_admin_created';

INSERT INTO Admin_Registration_Requests
    (Username, PasswordHash, FirstName, LastName, Email, Phone, Status, ReviewedBy, ReviewedAt, DecisionNote)
VALUES
    ('pending_adm', @dev_hash, 'Basem', 'Fouad', 'pending.adm@alexbook.local', '01200000001', 'Pending', NULL, NULL, NULL),
    ('rejected_adm', @dev_hash, 'Heba', 'Kamal', 'rejected.adm@alexbook.local', '01200000002', 'Rejected', 1, NOW(), 'Missing verification note.'),
    ('admin_two', @dev_hash, 'Karim', 'Hassan', 'admin2@alexbook.local', '01000000002', 'Approved', 1, NOW(), 'Approved during seed.');
