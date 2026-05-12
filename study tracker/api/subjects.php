<?php
/* filepath: api/subjects.php */
header("Content-Type: application/json");
require __DIR__ . '/../config.php';

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $userId = $_GET["user_id"] ?? 0;
    
    $stmt = $conn->prepare("SELECT id, name, category, icon, monthly_goal, total_time, created_at FROM subjects WHERE user_id = ? ORDER BY name");
    $stmt->execute([$userId]);
    $subjects = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    jsonResponse("success", "Subjects retrieved", $subjects);
    
} elseif ($_SERVER["REQUEST_METHOD"] === "POST") {
    $data = getInput();
    $userId = $data["user_id"] ?? 0;
    $name = trim($data["name"] ?? "");
    $category = trim($data["category"] ?? "General");
    $icon = trim($data["icon"] ?? "📚");
    $monthlyGoal = $data["monthly_goal"] ?? 15;

    if (empty($name)) {
        jsonResponse("error", "Subject name is required");
    }

    try {
        $stmt = $conn->prepare("INSERT INTO subjects (user_id, name, category, icon, monthly_goal) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$userId, $name, $category, $icon, $monthlyGoal]);
        jsonResponse("success", "Subject added successfully");
    } catch(PDOException $e) {
        jsonResponse("error", "Failed to add subject: " . $e->getMessage());
    }
    
} elseif ($_SERVER["REQUEST_METHOD"] === "DELETE") {
    $subjectId = $_GET["id"] ?? 0;
    
    try {
        $stmt = $conn->prepare("DELETE FROM subjects WHERE id = ?");
        $stmt->execute([$subjectId]);
        jsonResponse("success", "Subject deleted");
    } catch(PDOException $e) {
        jsonResponse("error", "Failed to delete subject");
    }
}
?>