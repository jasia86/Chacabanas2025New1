import React from 'react';
import { resetNCFConfiguration } from './utils/ncfHelpers';

const ResetNCFButton = () => {
    const handleReset = () => {
        if (window.confirm('¿Está seguro que desea reiniciar todos los rangos NCF? Esta acción eliminará todos los rangos configurados y no se puede deshacer.')) {
            // Usar la función de utilidad para reiniciar la configuración
            resetNCFConfiguration();
            
            alert('Rangos NCF reiniciados correctamente. La página se recargará para aplicar los cambios.');
            window.location.reload();
        }
    };
    
    return (
        <button 
            className="btn btn-sm btn-danger" 
            onClick={handleReset}
            title="Reiniciar todos los rangos NCF"
        >
            <i className="feather-refresh-cw me-1"></i> Reiniciar Rangos NCF
        </button>
    );
};

export default ResetNCFButton;
