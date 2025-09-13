import React from 'react'

const TablePagination = ({table}) => {
    return (
        <div className="row gy-2 modern-table-pagination-row">
            <div className="col-sm-12 col-md-5 p-0">
                <div className="dataTables_info text-lg-start text-center modern-table-info" id="proposalList_info" role="status" aria-live="polite">
                    Mostrando {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} a {Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, table.getFilteredRowModel().rows.length)} de {table.getFilteredRowModel().rows.length} entradas
                </div>
            </div>
            <div className="col-sm-12 col-md-7 p-0">
                <div className="dataTables_paginate paging_simple_numbers modern-table-pagination" id="proposalList_paginate">
                    <ul className="pagination mb-0 justify-content-md-end justify-content-center modern-pagination">
                        <li className={`paginate_button page-item previous modern-pagination-item ${!table.getCanPreviousPage() ? "disabled" : ""} `}
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            <a href="#" className="page-link modern-pagination-link">Anterior</a></li>
                        <li className="paginate_button page-item active modern-pagination-item">
                            <a href="#" aria-controls="proposalList" data-dt-idx="0" tabIndex="0" className="page-link modern-pagination-link">
                                {table.getState().pagination.pageIndex + 1}
                            </a>
                        </li>
                        <li className={`paginate_button page-item next modern-pagination-item ${!table.getCanNextPage() ? "disabled" : ""}`}
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            <a href="#" className="page-link modern-pagination-link">Siguiente</a>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    )
}

export default TablePagination