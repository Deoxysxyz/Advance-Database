<?php
/* filepath: api/goals.php */
header("Content-Type: application/json");
require __DIR__ . '/../config.php';

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $userId = $_GET["user_id"] ?? 0;

    $stmt = $conn->prepare("SELECT id, type, title, target, current, deadline FROM goals WHERE user_id = ? ORDER BY created_at DESC");
    $stmt->execute([$userId]);
    $goals = $stmt->fetchAll(PDO::FETCH_ASSOC);

    jsonResponse("success", "Goals retrieved", $goals);
} elseif ($_SERVER["REQUEST_METHOD"] === "POST") {
    $data = getInput();
    $userId = $data["user_id"] ?? 0;
    $title = trim($data["title"] ?? "");
    $type = trim($data["type"] ?? "Weekly Hours");
    $target = $data["target"] ?? 0;
    $deadline = $data["deadline"] ?? null;

    if (empty($title) || empty($target) || empty($deadline)) {
        jsonResponse("error", "Please fill in all fields");
    }

    try {
        $stmt = $conn->prepare("INSERT INTO goals (user_id, type, title, target, current, deadline) VALUES (?, ?, ?, ?, 0, ?)");
        $stmt->execute([$userId, $type, $title, $target, $deadline]);
        jsonResponse("success", "Goal added successfully");
    } catch(PDOException $e) {
        jsonResponse("error", "Failed to add goal: " . $e->getMessage());
    }
}
?>