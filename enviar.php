<?php
/**
 * Envío del formulario de cita.
 * Requiere hosting con PHP y la función mail() activa (la mayoría de hostings en España la tienen).
 * Si el hosting exige SMTP, sustituir mail() por PHPMailer.
 */

$DESTINO   = 'hola@martalois.es';           // ← correo de la psicóloga
$REMITENTE = 'web@martalois.es';            // ← un buzón del propio dominio (evita que vaya a spam)

$quiereJson = isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false;

function responder($ok, $json, $msg = '') {
    if ($json) {
        http_response_code($ok ? 200 : 400);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'mensaje' => $msg]);
    } else {
        header('Location: index.html' . ($ok ? '?enviado=1#contacto' : '?error=1#contacto'));
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder(false, $quiereJson, 'Método no permitido');

// Trampa anti-spam: si se rellena el campo oculto, fingimos éxito y no enviamos nada
if (!empty($_POST['web'])) responder(true, $quiereJson);

$limpia = function ($k, $max = 500) {
    $v = isset($_POST[$k]) ? trim((string) $_POST[$k]) : '';
    $v = str_replace(["\r", "\n", "%0a", "%0d"], ' ', $v);
    return mb_substr(strip_tags($v), 0, $max);
};

$nombre     = $limpia('nombre', 120);
$via        = $limpia('via', 20);
$telefono   = $limpia('telefono', 30);
$email      = $limpia('email', 150);
$adaptacion = $limpia('adaptacion', 300);
$mensaje    = isset($_POST['mensaje']) ? mb_substr(strip_tags(trim($_POST['mensaje'])), 0, 3000) : '';
$privacidad = !empty($_POST['privacidad']);

if ($nombre === '' || !$privacidad) responder(false, $quiereJson, 'Faltan datos obligatorios');
if (in_array($via, ['telefono', 'whatsapp'], true) && strlen(preg_replace('/\D/', '', $telefono)) < 9) responder(false, $quiereJson, 'Teléfono no válido');
if ($via === 'email' && !filter_var($email, FILTER_VALIDATE_EMAIL)) responder(false, $quiereJson, 'Correo no válido');

$vias = ['telefono' => 'Llamada', 'whatsapp' => 'WhatsApp', 'email' => 'Correo'];
$cuerpo  = "Nueva solicitud de cita desde la web\n\n";
$cuerpo .= "Nombre: $nombre\n";
$cuerpo .= "Prefiere respuesta por: " . ($vias[$via] ?? $via) . "\n";
$cuerpo .= "Teléfono: $telefono\n";
$cuerpo .= "Correo: $email\n";
$cuerpo .= "Adaptación que necesita: " . ($adaptacion !== '' ? $adaptacion : 'ninguna indicada') . "\n\n";
$cuerpo .= "Mensaje:\n" . ($mensaje !== '' ? $mensaje : '(sin mensaje)') . "\n";

$cabeceras  = "From: Web <$REMITENTE>\r\n";
if (filter_var($email, FILTER_VALIDATE_EMAIL)) $cabeceras .= "Reply-To: $email\r\n";
$cabeceras .= "Content-Type: text/plain; charset=UTF-8\r\n";

$asunto = '=?UTF-8?B?' . base64_encode("Solicitud de cita: $nombre") . '?=';
$enviado = mail($DESTINO, $asunto, $cuerpo, $cabeceras);

responder($enviado, $quiereJson, $enviado ? 'Enviado' : 'Error al enviar');
