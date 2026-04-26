-- ================= Drop entire database =================
DROP DATABASE IF EXISTS Gaming_Platform;
-- ================= Gaming Platform =================
CREATE DATABASE Gaming_Platform;
USE Gaming_Platform;

-- ================= DROP TABLES =================
-- ================= Drop dependent tables first =================
DROP TABLE IF EXISTS UserAchievements;
DROP TABLE IF EXISTS UserPlatform;
DROP TABLE IF EXISTS UserServer;
DROP TABLE IF EXISTS Purchases;
DROP TABLE IF EXISTS Plays;
DROP TABLE IF EXISTS Friends;
DROP TABLE IF EXISTS UserLeaderboard;
DROP TABLE IF EXISTS GamePlatform;
DROP TABLE IF EXISTS GameServer;
DROP TABLE IF EXISTS UserNumber;
DROP TABLE IF EXISTS UserEmail;


-- ================= Drop main entity tables =================
DROP TABLE IF EXISTS Achievements;
DROP TABLE IF EXISTS Leaderboard;
DROP TABLE IF EXISTS Games;
DROP TABLE IF EXISTS Platforms;
DROP TABLE IF EXISTS Servers;
DROP TABLE IF EXISTS Categories;
DROP TABLE IF EXISTS Users;
DROP TABLE IF EXISTS Developer;
DROP TABLE IF EXISTS Reviews;
DROP TABLE IF EXISTS Messages;

-- ================= USERS =================
CREATE TABLE Users (
    UserID INT PRIMARY KEY IDENTITY(1,1),
    Username VARCHAR(50) NOT NULL UNIQUE,
    Password VARCHAR(100) NOT NULL,
    FirstName VARCHAR(50),
    LastName VARCHAR(50),
    Country VARCHAR(50),
    JoinDate DATETIME
);

CREATE TABLE UserNumber (
    UserID INT,
    PhoneNumber VARCHAR(20),
    PRIMARY KEY (UserID, PhoneNumber),
);

CREATE TABLE UserEmail (
    UserID INT,
    Email VARCHAR(100),
    PRIMARY KEY (UserID, Email)
);

-- ================= CATEGORIES =================
CREATE TABLE Categories (
    CategoryID INT PRIMARY KEY IDENTITY(1,1),
    CategoryName VARCHAR(50) NOT NULL,
    CategoryDescription TEXT
);

-- ================= DEVELOPER =================
CREATE TABLE Developer (
    DeveloperID INT PRIMARY KEY IDENTITY(1,1),
    DeveloperName VARCHAR(100) NOT NULL,
    Website VARCHAR(100),
    Email VARCHAR(100),
    NumberOfGames INT,
    FoundedDate DATETIME,
    Country VARCHAR(50),
    State VARCHAR(50),
    City VARCHAR(50),
    Address VARCHAR(200)
);

-- ================= GAMES =================
CREATE TABLE Games (
    GameID INT PRIMARY KEY IDENTITY(1,1),
    GameName VARCHAR(100) NOT NULL,
    GameDescription TEXT,
    Website VARCHAR(100),
    Price DECIMAL(10,2) CHECK (Price >= 0),
    ReleaseDate DATETIME,
    Version VARCHAR(20),
    CategoryID INT,
    DeveloperID INT
);

-- ================= ACHIEVEMENTS =================
CREATE TABLE Achievements (
    AchievementID INT PRIMARY KEY IDENTITY(1,1),
    AchievementName VARCHAR(100) NOT NULL,
    Points INT NOT NULL,
    AchievementDescription TEXT,
    GameID INT NOT NULL
);

CREATE TABLE UserAchievements (
    UserID INT,
    AchievementID INT,
    DateAchieved DATETIME,
    PRIMARY KEY(UserID, AchievementID)
);

-- ================= LEADERBOARD =================
CREATE TABLE Leaderboard (
    LeaderboardID INT PRIMARY KEY IDENTITY(1,1),
    Season VARCHAR(50),
    CreateDate DATETIME,
    GameID INT NOT NULL
);

CREATE TABLE UserLeaderboard (
    LeaderboardID INT,
    UserID INT,
    Score INT,
    Rank INT,
    DateUpdated DATETIME,
    PRIMARY KEY (LeaderboardID, UserID)
);

-- ================= PLATFORMS =================
CREATE TABLE Platforms (
    PlatformID INT PRIMARY KEY IDENTITY(1,1),
    PlatformName VARCHAR(100) NOT NULL,
    Company VARCHAR(100),
    PlatformType VARCHAR(50),
    OnlineService BIT
);

CREATE TABLE UserPlatform (
    UserID INT,
    PlatformID INT,
    SubscriptionType VARCHAR(50),
    PRIMARY KEY(UserID, PlatformID)
);

CREATE TABLE GamePlatform (
    GameID INT,
    PlatformID INT,
    PRIMARY KEY(GameID, PlatformID)
);

-- ================= SERVERS =================
CREATE TABLE Servers (
    ServerID INT PRIMARY KEY IDENTITY(1,1),
    ServerName VARCHAR(100),
    Region VARCHAR(50),
    MaxPlayers INT,
    ServerType VARCHAR(50),
    Status VARCHAR(20)
);

CREATE TABLE UserServer (
    UserID INT,
    ServerID INT,
    PRIMARY KEY(UserID, ServerID)
);

CREATE TABLE GameServer (
    GameID INT,
    ServerID INT,
    PRIMARY KEY(GameID, ServerID)
 );

-- ================= MESSAGES =================

CREATE TABLE Messages (
    MessageID INT PRIMARY KEY IDENTITY(1,1),
    MessageText TEXT,
    SentDate DATETIME,
    SenderID INT,
    ReceiverID INT
);

-- ================= FRIENDS =================
CREATE TABLE Friends (
    UserID INT,
    FriendID INT,
    SinceDate DATETIME,
    FriendshipStatus VARCHAR(50),
    PRIMARY KEY(UserID, FriendID)
);

-- ================= PURCHASES =================
CREATE TABLE Purchases (
    UserID INT,
    GameID INT,
    PricePaid DECIMAL(10,2),
    PurchaseDate DATETIME,
    PRIMARY KEY(UserID, GameID)
);

-- ================= PLAYS =================
CREATE TABLE Plays (
    UserID INT NOT NULL,
    GameID INT NOT NULL,
    PRIMARY KEY (UserID, GameID)
);

-- ================= REVIEWS =================
CREATE TABLE Reviews (
    ReviewID INT PRIMARY KEY IDENTITY(1,1),
    Rating DECIMAL(10,2) CHECK(Rating BETWEEN 1 AND 5),
    Comment TEXT,
    ReviewDate DATETIME,
    UserID INT,
    GameID INT,
    UNIQUE(UserID, GameID)
);

-- ================= USERS =================
ALTER TABLE UserNumber
ADD CONSTRAINT FK_UserNumber_User
FOREIGN KEY (UserID) REFERENCES Users(UserID);

ALTER TABLE UserEmail
ADD CONSTRAINT FK_UserEmail_User
FOREIGN KEY (UserID) REFERENCES Users(UserID);


-- ================= GAMES =================
ALTER TABLE Games
ADD CONSTRAINT FK_Games_Category
FOREIGN KEY (CategoryID) REFERENCES Categories(CategoryID);

ALTER TABLE Games
ADD CONSTRAINT FK_Games_Developer
FOREIGN KEY (DeveloperID) REFERENCES Developer(DeveloperID);


-- ================= ACHIEVEMENTS =================
ALTER TABLE Achievements
ADD CONSTRAINT FK_Achievements_Game
FOREIGN KEY (GameID) REFERENCES Games(GameID);

ALTER TABLE UserAchievements
ADD CONSTRAINT FK_UserAchievements_User
FOREIGN KEY (UserID) REFERENCES Users(UserID);

ALTER TABLE UserAchievements
ADD CONSTRAINT FK_UserAchievements_Achievement
FOREIGN KEY (AchievementID) REFERENCES Achievements(AchievementID);


-- ================= LEADERBOARD =================
ALTER TABLE Leaderboard
ADD CONSTRAINT FK_Leaderboard_Game
FOREIGN KEY (GameID) REFERENCES Games(GameID);

ALTER TABLE UserLeaderboard
ADD CONSTRAINT FK_UserLeaderboard_Leaderboard
FOREIGN KEY (LeaderboardID) REFERENCES Leaderboard(LeaderboardID);

ALTER TABLE UserLeaderboard
ADD CONSTRAINT FK_UserLeaderboard_User
FOREIGN KEY (UserID) REFERENCES Users(UserID);


-- ================= PLATFORMS =================
ALTER TABLE UserPlatform
ADD CONSTRAINT FK_UserPlatform_User
FOREIGN KEY (UserID) REFERENCES Users(UserID);

ALTER TABLE UserPlatform
ADD CONSTRAINT FK_UserPlatform_Platform
FOREIGN KEY (PlatformID) REFERENCES Platforms(PlatformID);

ALTER TABLE GamePlatform
ADD CONSTRAINT FK_GamePlatform_Game
FOREIGN KEY (GameID) REFERENCES Games(GameID);

ALTER TABLE GamePlatform
ADD CONSTRAINT FK_GamePlatform_Platform
FOREIGN KEY (PlatformID) REFERENCES Platforms(PlatformID);


-- ================= SERVERS =================
ALTER TABLE UserServer
ADD CONSTRAINT FK_UserServer_User
FOREIGN KEY (UserID) REFERENCES Users(UserID);

ALTER TABLE UserServer
ADD CONSTRAINT FK_UserServer_Server
FOREIGN KEY (ServerID) REFERENCES Servers(ServerID);

ALTER TABLE GameServer
ADD CONSTRAINT FK_GameServer_Game
FOREIGN KEY (GameID) REFERENCES Games(GameID);

ALTER TABLE GameServer
ADD CONSTRAINT FK_GameServer_Server
FOREIGN KEY (ServerID) REFERENCES Servers(ServerID);


-- ================= FRIENDS & MESSAGES =================
ALTER TABLE Friends
ADD CONSTRAINT FK_Friends_User
FOREIGN KEY (UserID) REFERENCES Users(UserID);

ALTER TABLE Friends
ADD CONSTRAINT FK_Friends_Friend
FOREIGN KEY (FriendID) REFERENCES Users(UserID);

ALTER TABLE Messages
ADD CONSTRAINT FK_Messages_Sender
FOREIGN KEY (SenderID) REFERENCES Users(UserID);

ALTER TABLE Messages
ADD CONSTRAINT FK_Messages_Receiver
FOREIGN KEY (ReceiverID) REFERENCES Users(UserID);


-- ================= PURCHASES =================
ALTER TABLE Purchases
ADD CONSTRAINT FK_Purchases_User
FOREIGN KEY (UserID) REFERENCES Users(UserID);

ALTER TABLE Purchases
ADD CONSTRAINT FK_Purchases_Game
FOREIGN KEY (GameID) REFERENCES Games(GameID);


-- ================= PLAYS =================
ALTER TABLE Plays
ADD CONSTRAINT FK_Plays_User
FOREIGN KEY (UserID) REFERENCES Users(UserID);

ALTER TABLE Plays
ADD CONSTRAINT FK_Plays_Game
FOREIGN KEY (GameID) REFERENCES Games(GameID);


-- ================= REVIEWS =================
ALTER TABLE Reviews
ADD CONSTRAINT FK_Reviews_User
FOREIGN KEY (UserID) REFERENCES Users(UserID);

ALTER TABLE Reviews
ADD CONSTRAINT FK_Reviews_Game
FOREIGN KEY (GameID) REFERENCES Games(GameID);



-- ================= INSERT SAMPLE DATA (8 EXAMPLES) =================

-- Users
INSERT INTO Users (Username, Password, FirstName, LastName, Country, JoinDate) VALUES
('Ahmed123','pass123','Ahmed','Ali','Egypt','2024-01-10'),
('SaraGamer','pass456','Sara','Khalid','UAE','2024-02-15'),
('OmarPro','pass789','Omar','Hassan','Saudi Arabia','2024-03-01'),
('LinaX','pass321','Lina','Mohamed','Jordan','2024-03-20'),
('KhaledDev','pass654','Khaled','Farid','Egypt','2024-04-05'),
('MonaGamer','pass987','Mona','Samir','Egypt','2024-04-10'),
('AliX','pass111','Ali','Tamer','UAE','2024-04-12'),
('NadaY','pass222','Nada','Fathi','Jordan','2024-04-15');

--  USERNUMBER 
INSERT INTO UserNumber (UserId, PhoneNumber) VALUES
(1,'01012345678'),
(2,'01123456789'),
(3,'01234567890'),
(4,'01098765432'),
(5,'01187654321'),
(6,'01211223344'),
(7,'01099887766'),
(8,'01122334455');

--  USEREMAIL 
INSERT INTO UserEmail (UserId, Email) VALUES
(1,'ahmed123@gmail.com'),
(2,'saraGamer@gmail.com'),
(3,'omarPro@gmail.com'),
(4,'linaX@gmail.com'),
(5,'khaledDev@gmail.com'),
(6,'monaY@gmail.com'),
(7,'aliH@gmail.com'),
(8,'nohaF@gmail.com');

--  FRIENDS 
INSERT INTO Friends (UserID, FriendID, SinceDate) VALUES
(1,2,'2024-01-01'),
(1,3,'2024-01-05'),
(2,4,'2024-02-01'),
(3,5,'2024-02-10'),
(4,6,'2024-03-01'),
(5,7,'2024-03-15'),
(6,8,'2024-04-01'),
(7,1,'2024-04-05');

-- Categories
INSERT INTO Categories (CategoryName, CategoryDescription) VALUES
('Action','Fast-paced action games'),
('Sports','Sports simulation games'),
('Adventure','Story-based adventure games'),
('RPG','Role playing games'),
('Strategy','Strategic thinking games');

-- Developer
INSERT INTO Developer (DeveloperName, Website, Email, NumberOfGames, FoundedDate, Country, State, City, Address) VALUES
('Activision','www.activision.com','contact@activision.com',10,'2000-01-01','USA','California','Los Angeles','123 Main St'),
('EA Sports','www.ea.com','support@ea.com',15,'1982-05-01','USA','California','Redwood City','200 Oak St'),
('Ubisoft','www.ubisoft.com','info@ubisoft.com',20,'1986-03-01','France','Île-de-France','Montreuil','50 Rue'),
('FromSoftware','www.fromsoftware.jp','contact@fromsoftware.jp',12,'1986-11-01','Japan','Tokyo','Tokyo','5-1-1 Chiyoda'),
('Supercell','www.supercell.com','support@supercell.com',8,'2010-05-01','Finland','Uusimaa','Helsinki','Street 20'),
('EpicGames','www.epicgames.com','help@epicgames.com',25,'1991-06-01','USA','North Carolina','Cary','620 Crossroads Blvd'),
('Bethesda','www.bethesda.com','contact@bethesda.com',18,'1986-10-01','USA','Maryland','Rockville','1 Bethesda Ave'),
('SquareEnix','www.square-enix.com','support@square-enix.com',30,'1975-09-01','Japan','Tokyo','Tokyo','Tokyo Tower');

-- Games
INSERT INTO Games (GameName, GameDescription, Website, Price, ReleaseDate, Version, CategoryID, DeveloperID) VALUES
('Call of Duty','Action shooter','www.callofduty.com',60,'2023-11-10','1.0',1,1),
('FIFA 24','Football simulator','www.ea.com/fifa24',70,'2023-09-29','24',2,2),
('Assassin Creed','Adventure game','www.ubisoft.com/ac',65,'2023-10-05','3.0',3,3),
('Elden Ring','RPG open world','www.eldenring.com',75,'2022-02-25','1.5',4,4),
('Clash Royale','Card strategy','www.supercell.com/clash',0,'2016-03-02','2.1',5,5),
('Fortnite','Battle Royale','www.epicgames.com/fortnite',0,'2017-07-21','15',1,6),
('Skyrim','Fantasy RPG','www.bethesda.com/skyrim',50,'2011-11-11','1.2',4,7),
('Final Fantasy XV','Adventure RPG','www.square-enix.com/ffxv',60,'2016-11-29','1.0',4,8);

-- Platforms
INSERT INTO Platforms (PlatformName, Company, PlatformType, OnlineService) VALUES
('Steam','Valve','PC',1),
('PlayStation Network','Sony','Console',1),
('Xbox Live','Microsoft','Console',1),
('Epic Games Store','Epic Games','PC',1),
('Nintendo Switch Online','Nintendo','Console',1),
('Origin','EA','PC',1),
('Google Play','Google','Mobile',1),
('App Store','Apple','Mobile',1);

-- UserPlatform
INSERT INTO UserPlatform (UserID, PlatformID, SubscriptionType) VALUES
(1, 1, 'Premium'),
(2, 1, 'Free'),
(3, 2, 'Premium'),
(4, 3, 'Free'),
(5, 2, 'Premium'),
(6, 3, 'Free'),
(7, 1, 'Premium'),
(8, 2, 'Free');

-- GamePlatform 
INSERT INTO GamePlatform (GameID, PlatformID) VALUES
(1,1),(2,2),(3,3),(4,1),(5,2),(6,4),(7,1),(8,4);

--  PURCHASES 
INSERT INTO Purchases (UserID, GameID, PricePaid, PurchaseDate) VALUES
(1,1,60,'2024-04-01'),
(2,2,70,'2024-04-02'),
(3,3,65,'2024-04-03'),
(4,4,75,'2024-04-04'),
(5,5,0,'2024-04-05'),
(6,6,50,'2024-04-06'),
(7,7,55,'2024-04-07'),
(8,8,40,'2024-04-08');

--  PLAYS 
INSERT INTO Plays (UserID, GameID) VALUES
(1,1),
(2,2),
(3,3),
(4,4),
(5,5),
(6,6),
(7,7),
(8,8);

-- Servers
INSERT INTO Servers (ServerName, Region, MaxPlayers, ServerType, Status) VALUES
('US-East-1','USA',100,'PVP','Active'),
('EU-West-1','Germany',120,'PVE','Active'),
('Asia-1','Japan',80,'PVP','Maintenance'),
('US-West-2','USA',150,'PVE','Active'),
('MiddleEast-1','UAE',90,'PVP','Active'),
('EU-Central-2','France',100,'PVE','Active'),
('Asia-2','South Korea',100,'PVP','Active'),
('US-East-2','USA',120,'PVE','Active');

-- UserServer 
INSERT INTO UserServer (UserID, ServerID) VALUES
(1,1),(2,2),(3,3),(4,4),(5,5),(6,6),(7,7),(8,8);

-- GameServer 
INSERT INTO GameServer (GameID, ServerID) VALUES
(1,1),(2,2),(3,3),(4,4),(5,5),(6,6),(7,7),(8,8);

--  ACHIEVEMENTS 
INSERT INTO Achievements (GameID, AchievementName, AchievementDescription, Points) VALUES
(1,'First Kill','Achieve your first kill',10),
(2,'Top Scorer','Score 5 goals in one match',20),
(3,'Stealth Master','Complete mission silently',30),
(4,'Boss Slayer','Defeat a boss',50),
(5,'Champion','Win 10 matches',40),
(6,'Marathon','Play 100 matches',25),
(7,'Collector','Collect 50 items',35),
(8,'Speedster','Finish level in record time',15);

-- UserAchievements
INSERT INTO UserAchievements (UserID, AchievementID, DateAchieved) VALUES
(1,1,'2024-05-01'),(2,2,'2024-05-02'),
(3,3,'2024-05-03'),(4,4,'2024-05-04'),
(5,5,'2024-05-05'),(6,1,'2024-05-06'),
(7,2,'2024-05-07'),(8,3,'2024-05-08');

-- Reviews
INSERT INTO Reviews (UserID, GameID, Rating, Comment, ReviewDate) VALUES
(1,1,5,'Amazing game!','2024-05-01'),
(2,2,4,'Very good','2024-05-02'),
(3,3,5,'Loved it!','2024-05-03'),
(4,4,5,'Best RPG ever','2024-05-04'),
(5,5,3,'Good but simple','2024-05-05'),
(6,6,4,'Fun to play','2024-05-06'),
(7,7,5,'Highly recommended','2024-05-07'),
(8,8,4,'Nice graphics','2024-05-08');

-- Leaderboard
INSERT INTO Leaderboard (Season, CreateDate, GameID) VALUES
('Spring 2024','2024-05-01',1),
('Spring 2024','2024-05-01',2),
('Spring 2024','2024-05-01',3),
('Spring 2024','2024-05-01',4),
('Spring 2024','2024-05-01',5),
('Spring 2024','2024-05-01',6),
('Spring 2024','2024-05-01',7),
('Spring 2024','2024-05-01',8);

-- UserLeaderboard 
INSERT INTO UserLeaderboard (LeaderboardID, UserID, Score, Rank, DateUpdated) VALUES
(1,1,1500,1,'2024-05-01'),
(1,3,1400,2,'2024-05-01'),
(2,2,2000,1,'2024-05-01'),
(3,4,2200,1,'2024-05-01'),
(4,5,3000,1,'2024-05-01'),
(5,6,1800,1,'2024-05-01'),
(6,7,2500,1,'2024-05-01'),
(7,8,2700,1,'2024-05-01');

--  MESSAGES 
INSERT INTO Messages (SenderID, ReceiverID, MessageText, SentDate) VALUES
(1,2,'Hey, want to join my game?','2024-05-01 10:00:00'),
(2,1,'Sure! I am in','2024-05-01 10:05:00'),
(3,4,'Let’s team up','2024-05-02 11:00:00'),
(4,3,'On my way','2024-05-02 11:05:00'),
(5,6,'Good luck in the match','2024-05-03 12:00:00'),
(6,5,'Thanks!','2024-05-03 12:05:00'),
(7,8,'Anyone online?','2024-05-04 13:00:00'),
(8,7,'I am here','2024-05-04 13:05:00');

-- ================= DISPLAY DATA =================

SELECT * FROM Users;
SELECT * FROM UserNumber;
SELECT * FROM UserEmail;

SELECT * FROM Categories;
SELECT * FROM Developer;
SELECT * FROM Games;

SELECT * FROM Achievements;
SELECT * FROM UserAchievements;

SELECT * FROM Platforms;
SELECT * FROM UserPlatform;
SELECT * FROM GamePlatform;

SELECT * FROM Servers;
SELECT * FROM UserServer;
SELECT * FROM GameServer;

SELECT * FROM Friends;
SELECT * FROM Messages;

SELECT * FROM Purchases;
SELECT * FROM Plays;

SELECT * FROM Reviews;

SELECT * FROM Leaderboard;
SELECT * FROM UserLeaderboard;



-- ================= 1. Games + Category + Developer =================
SELECT 
    g.GameName,
    c.CategoryName,
    d.DeveloperName,
    g.Price
FROM Games g
JOIN Categories c ON g.CategoryID = c.CategoryID
JOIN Developer d ON g.DeveloperID = d.DeveloperID;


-- ================= 2. Users + Purchases =================
SELECT 
    u.Username,
    g.GameName,
    p.PricePaid,
    p.PurchaseDate
FROM Users u
JOIN Purchases p ON u.UserID = p.UserID
JOIN Games g ON p.GameID = g.GameID;


-- ================= 3. Leaderboard =================
SELECT 
    u.Username,
    g.GameName,
    ul.Score,
    ul.Rank
FROM UserLeaderboard ul
JOIN Users u ON ul.UserID = u.UserID
JOIN Leaderboard l ON ul.LeaderboardID = l.LeaderboardID
JOIN Games g ON l.GameID = g.GameID
ORDER BY ul.Score DESC;


-- ================= 4. Friends =================
SELECT 
    u1.Username AS U,
    u2.Username AS F,
    f.SinceDate
FROM Friends f
JOIN Users u1 ON f.UserID = u1.UserID
JOIN Users u2 ON f.FriendID = u2.UserID;


-- ================= 5. Messages =================
SELECT 
    s.Username AS Sender,
    r.Username AS Receiver,
    m.MessageText,
    m.SentDate
FROM Messages m
JOIN Users s ON m.SenderID = s.UserID
JOIN Users r ON m.ReceiverID = r.UserID;


-- ================= 6. Reviews =================
SELECT 
    u.Username,
    g.GameName,
    r.Rating,
    r.Comment
FROM Reviews r
JOIN Users u ON r.UserID = u.UserID
JOIN Games g ON r.GameID = g.GameID;;

-- ================= 7. Average Rating =================
SELECT 
    g.GameName,
    AVG(r.Rating) AS AvgRating
FROM Reviews r
JOIN Games g ON r.GameID = g.GameID
GROUP BY g.GameName;