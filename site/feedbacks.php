<?php
// Set response type to JSON
header('Content-Type: application/json');

// Ensure upload directory exists
$uploadDir = 'uploads/';
if (!file_exists($uploadDir)) {
    @mkdir($uploadDir, 0777, true);
}

$dataFile = 'feedbacks.json';
$response = array('status' => 'error', 'message' => 'Something went wrong');

// Utility to safely retrieve POST values (Compatible with legacy PHP)
function get_param($key) {
    return isset($_POST[$key]) ? trim($_POST[$key]) : '';
}

$fullname    = get_param('fullname');
$email       = get_param('email');
$phone       = get_param('phone');
$whatsapp    = get_param('whatsapp');
$reaching_as = get_param('reaching_as');
$state       = get_param('state');
$lga         = get_param('lga');
$ward        = get_param('ward');
$polling_unit= get_param('polling_unit');
$message     = get_param('message');

// Required field validation
//if (empty($fullname) || empty($email) || empty($phone) || empty($whatsapp) || empty($reaching_as) || empty($state) || empty($lga) || empty($ward) || empty($polling_unit)) {
if (empty($fullname) || empty($email) || empty($phone) || empty($message)) {
    $response['message'] = 'Please fill out all required fields.';
    echo json_encode($response);
    exit;
}

$uploadedFilePath = '';

// Process optional picture upload
if (isset($_FILES['picture']) && $_FILES['picture']['error'] == 0) {
    $maxSize = 20 * 1024 * 1024; // 20MB limit
    if ($_FILES['picture']['size'] > $maxSize) {
        $response['message'] = 'File size exceeds 20MB limit.';
        echo json_encode($response);
        exit;
    }

    $fileName = $_FILES['picture']['name'];
    $fileTmp  = $_FILES['picture']['tmp_name'];
    $fileExt  = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

    $allowedExts = array('jpg', 'jpeg', 'png', 'gif', 'webp');
    if (!in_array($fileExt, $allowedExts)) {
        $response['message'] = 'Invalid file format. Only images (JPG, PNG, GIF, WEBP) are allowed.';
        echo json_encode($response);
        exit;
    }

    // Save with unique name
    $newFileName = time() . '_' . rand(1000, 9999) . '.' . $fileExt;
    $targetPath = $uploadDir . $newFileName;

    if (move_uploaded_file($fileTmp, $targetPath)) {
        $uploadedFilePath = $targetPath;
    } else {
        $response['message'] = 'Failed to upload supporting image.';
        echo json_encode($response);
        exit;
    }
}

// Format submission record
$newRecord = array(
    'id'           => time(),
    'fullname'     => $fullname,
    'email'        => $email,
    'phone'        => $phone,
    'whatsapp'     => $whatsapp,
    'reaching_as'  => $reaching_as,
    'state'        => $state,
    'lga'          => $lga,
    'ward'         => $ward,
    'polling_unit' => $polling_unit,
    'message'      => $message,
    'picture_path' => $uploadedFilePath,
    'submitted_at' => date('Y-m-d H:i:s')
);

// Read existing JSON data or initialize empty array
$currentData = array();
if (file_exists($dataFile)) {
    $fileContents = file_get_contents($dataFile);
    if (!empty($fileContents)) {
        $currentData = json_decode($fileContents, true);
        if (!is_array($currentData)) {
            $currentData = array();
        }
    }
}

// Append new entry and save to JSON file
$currentData[] = $newRecord;
if (file_put_contents($dataFile, json_encode($currentData))) {
    $response['status']  = 'success';
    $response['message'] = 'Thank you! Your feedback has been received.';
} else {
    $response['message'] = 'Could not update record storage file.';
}

echo json_encode($response);
exit;
?>