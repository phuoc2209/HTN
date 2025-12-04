export interface IPayrollService {
    // Payroll calculations
    calculateMonthlyPayroll(userId: string, month: string, year: string): Promise<any>;
    calculateOvertimePay(userId: string, month: string, year: string): Promise<any>;
    calculateDeductions(userId: string, month: string, year: string): Promise<any>;

    // Payroll records management
    getPayrollRecords(userId: string, fromDate: string, toDate: string): Promise<any[]>;
    createPayrollRecord(payrollData: any): Promise<any>;
    updatePayrollRecord(recordId: string, payrollData: any): Promise<any>;

    // Integration with external systems
    syncWithAccountingSystem(payrollData: any): Promise<any>;
    syncWithBankAPI(payrollData: any): Promise<any>;

    // Compliance checks
    checkLaborLawCompliance(userId: string, month: string, year: string): Promise<any>;
    validateOvertimeLimits(userId: string, month: string, year: string): Promise<any>;

    // Reports
    generatePayrollReport(month: string, year: string, departmentId?: string): Promise<any>;
    generateTaxReport(month: string, year: string): Promise<any>;
    generateInsuranceReport(month: string, year: string): Promise<any>;
}

export interface PayrollRecord {
    id: string;
    userId: string;
    month: string;
    year: string;
    baseSalary: number;
    overtimeAmount: number;
    allowances: number;
    deductions: number;
    taxAmount: number;
    insuranceAmount: number;
    totalPay: number;
    status: 'draft' | 'calculated' | 'approved' | 'paid';
    createdAt: string;
    updatedAt: string;
}

export interface PayrollCalculation {
    baseSalary: number;
    overtimeHours: number;
    overtimeRate: number;
    overtimeAmount: number;
    allowances: {
        transport: number;
        meal: number;
        other: number;
    };
    deductions: {
        late: number;
        absent: number;
        other: number;
    };
    grossPay: number;
    taxAmount: number;
    insuranceAmount: number;
    netPay: number;
}

