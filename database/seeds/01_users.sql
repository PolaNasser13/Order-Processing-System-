-- Dev-only password for all seeded users/requests: Password@123
SET @dev_hash := '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

INSERT INTO Users
    (Username, PasswordHash, FirstName, LastName, Email, Phone, ShippingAddress, Role, ProfileImage)
VALUES
    ('admin_one', @dev_hash, 'Nadia', 'Mansour', 'admin1@alexbook.local', '01000000001', NULL, 'Admin', NULL),
    ('admin_two', @dev_hash, 'Karim', 'Hassan', 'admin2@alexbook.local', '01000000002', NULL, 'Admin', NULL),
    ('client_01', @dev_hash, 'Omar', 'Ali', 'client1@alexbook.local', '01100000001', '12 Stanley St, Alexandria', 'Client', NULL),
    ('client_02', @dev_hash, 'Salma', 'Mahmoud', 'client2@alexbook.local', '01100000002', '45 Gleem Bay, Alexandria', 'Client', NULL),
    ('client_03', @dev_hash, 'Youssef', 'Tarek', 'client3@alexbook.local', '01100000003', '8 Smouha Ave, Alexandria', 'Client', NULL),
    ('client_04', @dev_hash, 'Mona', 'Adel', 'client4@alexbook.local', '01100000004', '21 Louran Rd, Alexandria', 'Client', NULL),
    ('client_05', @dev_hash, 'Hossam', 'Nabil', 'client5@alexbook.local', '01100000005', '33 Sporting St, Alexandria', 'Client', NULL),
    ('client_06', @dev_hash, 'Dina', 'Sherif', 'client6@alexbook.local', '01100000006', '9 Saba Pasha, Alexandria', 'Client', NULL),
    ('client_07', @dev_hash, 'Tamer', 'Ibrahim', 'client7@alexbook.local', '01100000007', '17 Miami St, Alexandria', 'Client', NULL),
    ('client_08', @dev_hash, 'Rania', 'Samir', 'client8@alexbook.local', '01100000008', '54 Sidi Gaber, Alexandria', 'Client', NULL);

UPDATE System_Settings
SET SettingValue = '1'
WHERE SettingKey = 'first_admin_created';

INSERT INTO Admin_Registration_Requests
    (Username, PasswordHash, FirstName, LastName, Email, Phone, Status, ReviewedBy, ReviewedAt, DecisionNote)
VALUES
    ('pending_adm', @dev_hash, 'Basem', 'Fouad', 'pending.adm@alexbook.local', '01200000001', 'Pending', NULL, NULL, NULL),
    ('rejected_adm', @dev_hash, 'Heba', 'Kamal', 'rejected.adm@alexbook.local', '01200000002', 'Rejected', 1, NOW(), 'Missing verification note.'),
    ('approved_adm', @dev_hash, 'Ziad', 'Ramy', 'approved.adm@alexbook.local', '01200000003', 'Approved', 1, NOW(), 'Approved during seed.');
