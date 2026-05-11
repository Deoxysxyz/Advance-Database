<?php
// filepath: c:\Users\alihs\study tracker\logout.php
session_start();
session_destroy();
header('Location: index.html');
exit();
?>