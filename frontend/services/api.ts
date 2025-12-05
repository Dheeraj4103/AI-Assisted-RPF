const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000/api';

async function handleResp(resp: Response) {
    if (!resp.ok) {
        const text = await resp.text();
        throw new Error(text || resp.statusText);
    }
    return resp.status === 204 ? null : resp.json();
}

export async function getRFPs() {
    const resp = await fetch(`${BASE}/rfps`);
    return handleResp(resp);
}

export async function createRFP(payload: any) {
    const resp = await fetch(`${BASE}/rfps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    return handleResp(resp);
}

export async function addQuotation(rfpId: string, payload: any) {
    const resp = await fetch(`${BASE}/rfps/${rfpId}/quotations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    return handleResp(resp);
}

export async function evaluateRFP(rfpId: string) {
    const resp = await fetch(`${BASE}/rfps/${rfpId}/evaluate`, {
        method: 'POST'
    });
    return handleResp(resp);
}

export async function getEvaluationResults(rfpId: string) {
    const resp = await fetch(`${BASE}/rfps/${rfpId}/evaluation-results`);
    return handleResp(resp);
}

export async function getQuotations(rfpId: string) {
    const resp = await fetch(`${BASE}/rfps/${rfpId}/quotations`);
    return handleResp(resp);
}

export async function submitFeedback(rfpId: string, payload: any) {
    const resp = await fetch(`${BASE}/rfps/${rfpId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    return handleResp(resp);
}

export async function getTuningHistory(rfpId: string) {
    const resp = await fetch(`${BASE}/rfps/${rfpId}/tuning-history`);
    return handleResp(resp);
}

export async function getAnalytics(rfpId: string) {
    const resp = await fetch(`${BASE}/rfps/${rfpId}/analytics`);
    return handleResp(resp);
}

export async function sendRFPToVendors(rfpId: string, vendorIds: string[]) {
    const resp = await fetch(`${BASE}/rfps/${rfpId}/send-to-vendors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendorIds })
    });
    return handleResp(resp);
}

export async function getVendors() {
    const resp = await fetch(`${BASE}/vendors`);
    return handleResp(resp);
}

export async function createVendor(payload: any) {
    const resp = await fetch(`${BASE}/vendors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    return handleResp(resp);
}

export default {
    getRFPs,
    createRFP,
    addQuotation,
    evaluateRFP,
    getEvaluationResults,
    submitFeedback,
    getTuningHistory,
    getAnalytics,
    sendRFPToVendors,
    getVendors,
    createVendor
};
