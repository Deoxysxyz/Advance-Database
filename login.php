<?php
header("Content-Type: application/json");
require __DIR__ . "/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    jsonResponse("error", "Invalid request method");
}

$data = getInput();
$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

if (empty($email) || empty($password)) {
    jsonResponse("error", "Please fill in all fields");
}

try {
    $stmt = $conn->prepare("SELECT id, name, email, password FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user && password_verify($password, $user["password"])) {
        jsonResponse("success", "Login successful", [
            "id" => $user["id"],
            "name" => $user["name"],
            "email" => $user["email"]
        ]);
    } else {
        jsonResponse("error", "Invalid email or password");
    }
} catch(PDOException $e) {
    jsonResponse("error", "Login failed: " . $e->getMessage());
}
?>