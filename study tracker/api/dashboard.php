<?php
/* filepath: api/dashboard.php */
header("Content-Type: application/json");
require __DIR__ . '/../config.php';

$userId = intval($_GET["user_id"] ?? 0);
if ($userId <= 0) {
    jsonResponse("error", "Missing or invalid user_id");
}

try {
    // Total study time
    $stmt = $conn->prepare("SELECT COALESCE(SUM(duration), 0) as total FROM sessions WHERE user_id = ?");
    $stmt->execute([$userId]);
    $totalTime = $stmt->fetch()["total"] ?? 0;

    // Today's study time
    $stmt = $conn->prepare("SELECT COALESCE(SUM(duration), 0) as today FROM sessions WHERE user_id = ? AND session_date = CURDATE()");
    $stmt->execute([$userId]);
    $todayTime = $stmt->fetch()["today"] ?? 0;

    // Weekly goal
    $stmt = $conn->prepare("SELECT target FROM goals WHERE user_id = ? AND type = 'Weekly Hours' ORDER BY id DESC LIMIT 1");
    $stmt->execute([$userId]);
    $goalTime = $stmt->fetch()["target"] ?? 20;

    // Recent sessions
    $stmt = $conn->prepare(
        "SELECT s.id, s.subject_id, sub.name as subject_name, sub.icon as subject_icon, s.duration, s.session_date
         FROM sessions s
         JOIN subjects sub ON s.subject_id = sub.id
         WHERE s.user_id = ?
         ORDER BY s.created_at DESC
         LIMIT 5"
    );
    $stmt->execute([$userId]);
    $recentActivity = $stmt->fetchAll(PDO::FETCH_ASSOC);

    jsonResponse("success", "Dashboard data retrieved", [
        "total_time" => $totalTime,
        "today_time" => $todayTime,
        "goal_time" => $goalTime,
        "recent_activity" => $recentActivity
    ]);
} catch(PDOException $e) {
    jsonResponse("error", "Failed to load dashboard: " . $e->getMessage());
}
?>