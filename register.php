<?php
header("Content-Type: application/json");
require __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    jsonResponse("error", "Invalid request method");
}

$data = getInput();
$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

if (empty($name) || empty($email) || empty($password)) {
    jsonResponse("error", "Please fill in all fields");
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse("error", "Invalid email format");
}

if (strlen($password) < 6) {
    jsonResponse("error", "Password must be at least 6 characters");
}

try {
    // Check if email exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    
    if ($stmt->fetch()) {
        jsonResponse("error", "Email already exists");
    }

    // Hash password
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    // Insert user
    $stmt = $conn->prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)");
    $stmt->execute([$name, $email, $hashedPassword]);
    $userId = $conn->lastInsertId();

    // Create default subjects for new user
    $defaultSubjects = [
        ["name" => "Math", "category" => "STEM · Algebra & Calculus", "icon" => "➕", "monthly_goal" => 15],
        ["name" => "Science", "category" => "STEM · Chemistry & Biology", "icon" => "🔬", "monthly_goal" => 15],
        ["name" => "English", "category" => "Humanities · Language Arts", "icon" => "📖", "monthly_goal" => 15],
        ["name" => "Filipino", "category" => "Humanities · Language", "icon" => "🗣️", "monthly_goal" => 15],
        ["name" => "Programming", "category" => "STEM · Computer Science", "icon" => "💻", "monthly_goal" => 50],
    ];
    $subStmt = $conn->prepare("INSERT INTO subjects (user_id, name, category, icon, monthly_goal) VALUES (?, ?, ?, ?, ?)");
    foreach ($defaultSubjects as $subject) {
        $subStmt->execute([$userId, $subject['name'], $subject['category'], $subject['icon'], $subject['monthly_goal']]);
    }

    // Create a default weekly goal
    $goalStmt = $conn->prepare("INSERT INTO goals (user_id, type, target, current, deadline) VALUES (?, ?, ?, ?, ?)");
    $goalStmt->execute([$userId, 'Weekly Hours', 20, 0, date('Y-m-d', strtotime('+7 days'))]);

    jsonResponse("success", "Account created successfully", [
        "id" => $userId,
        "name" => $name,
        "email" => $email
    ]);
} catch(PDOException $e) {
    jsonResponse("error", "Registration failed: " . $e->getMessage());
}
?>