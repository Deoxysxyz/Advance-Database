<?php
/* filepath: api/sessions.php */
header("Content-Type: application/json");
require __DIR__ . '/../config.php';

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    // Get all sessions for a user
    $userId = $_GET["user_id"] ?? 0;
    
    $stmt = $conn->prepare("
        SELECT s.id, s.duration, s.session_date, s.notes, sub.name as subject_name, sub.icon as subject_icon 
        FROM sessions s 
        JOIN subjects sub ON s.subject_id = sub.id 
        WHERE s.user_id = ? 
        ORDER BY s.session_date DESC, s.created_at DESC
    ");
    $stmt->execute([$userId]);
    $sessions = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    jsonResponse("success", "Sessions retrieved", $sessions);
    
} elseif ($_SERVER["REQUEST_METHOD"] === "POST") {
    // Add new session
    $data = getInput();
    $userId = $data["user_id"] ?? 0;
    $subjectId = $data["subject_id"] ?? 0;
    $duration = $data["duration"] ?? 0;
    $date = $data["date"] ?? date("Y-m-d");
    $notes = trim($data["notes"] ?? "");

    if (empty($subjectId) || empty($duration) || empty($date)) {
        jsonResponse("error", "Please fill in all fields");
    }

    try {
        $stmt = $conn->prepare("INSERT INTO sessions (user_id, subject_id, duration, notes, session_date) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$userId, $subjectId, $duration, $notes, $date]);

        // Update subject total time
        $updateSub = $conn->prepare("UPDATE subjects SET total_time = total_time + ? WHERE id = ?");
        $updateSub->execute([$duration, $subjectId]);

        jsonResponse("success", "Session added successfully");
    } catch(PDOException $e) {
        jsonResponse("error", "Failed to add session: " . $e->getMessage());
    }
    
} elseif ($_SERVER["REQUEST_METHOD"] === "DELETE") {
    // Delete session
    $sessionId = $_GET["id"] ?? 0;
    
    try {
        $stmt = $conn->prepare("DELETE FROM sessions WHERE id = ?");
        $stmt->execute([$sessionId]);
        jsonResponse("success", "Session deleted");
    } catch(PDOException $e) {
        jsonResponse("error", "Failed to delete session");
    }
}
?>