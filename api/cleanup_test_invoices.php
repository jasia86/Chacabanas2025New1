<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    $pdo = new PDO('mysql:host=localhost;dbname=chacabanas2025E', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        $pattern = $input['pattern'] ?? 'TEST-%';
        
        // Inicio transacción
        $pdo->beginTransaction();
        
        try {
            // Obtener IDs de facturas de prueba
            $stmt = $pdo->prepare("SELECT id FROM facturas WHERE numero_factura LIKE ?");
            $stmt->execute([$pattern]);
            $testInvoices = $stmt->fetchAll(PDO::FETCH_COLUMN);
            
            if (!empty($testInvoices)) {
                $placeholders = str_repeat('?,', count($testInvoices) - 1) . '?';
                
                // Eliminar pagos de facturas de prueba
                $stmt = $pdo->prepare("DELETE FROM factura_pagos WHERE factura_id IN ($placeholders)");
                $stmt->execute($testInvoices);
                $deletedPayments = $stmt->rowCount();
                
                // Eliminar líneas de facturas de prueba
                $stmt = $pdo->prepare("DELETE FROM factura_lineas WHERE factura_id IN ($placeholders)");
                $stmt->execute($testInvoices);
                $deletedLines = $stmt->rowCount();
                
                // Eliminar facturas de prueba
                $stmt = $pdo->prepare("DELETE FROM facturas WHERE numero_factura LIKE ?");
                $stmt->execute([$pattern]);
                $deletedInvoices = $stmt->rowCount();
                
                $pdo->commit();
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Datos de prueba eliminados exitosamente',
                    'deleted' => [
                        'invoices' => $deletedInvoices,
                        'lines' => $deletedLines,
                        'payments' => $deletedPayments
                    ],
                    'pattern' => $pattern
                ]);
            } else {
                $pdo->commit();
                echo json_encode([
                    'success' => true,
                    'message' => 'No se encontraron facturas de prueba para eliminar',
                    'deleted' => [
                        'invoices' => 0,
                        'lines' => 0,
                        'payments' => 0
                    ],
                    'pattern' => $pattern
                ]);
            }
        } catch (Exception $e) {
            $pdo->rollback();
            throw $e;
        }
    } else {
        // GET - Solo mostrar estadísticas
        $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM facturas");
        $stmt->execute();
        $total = $stmt->fetchColumn();
        
        $stmt = $pdo->prepare("SELECT COUNT(*) as test_count FROM facturas WHERE numero_factura LIKE 'TEST-%'");
        $stmt->execute();
        $testCount = $stmt->fetchColumn();
        
        echo json_encode([
            'success' => true,
            'statistics' => [
                'total_invoices' => $total,
                'test_invoices' => $testCount
            ]
        ]);
    }
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Error de base de datos: ' . $e->getMessage()
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>
