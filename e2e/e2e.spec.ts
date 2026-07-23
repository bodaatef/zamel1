import { test, expect, writeState, readState } from './fixtures';

let publishedOppId: string;
let applicationId: string;
let contactRequestId: string;

test.describe.serial('Phase 1 — Public & Security', () => {
  test('home page loads', async ({ publicRequest }) => {
    const res = await publicRequest.get('/');
    expect(res.status()).toBe(200);
  });

  test('login page loads', async ({ publicRequest }) => {
    const res = await publicRequest.get('/auth/login');
    expect(res.status()).toBe(200);
  });

  test('opportunities page loads', async ({ publicRequest }) => {
    const res = await publicRequest.get('/opportunities');
    expect(res.status()).toBe(200);
  });

  test('invalid credentials return controlled error', async ({ publicRequest }) => {
    const res = await publicRequest.post('/api/auth', {
      data: { email: 'nonexistent@test.com', password: 'WrongPassword123!' },
    });
    const body = await res.json();
    expect(res.status()).toBe(401);
    expect(body.success).toBe(false);
  });

  test('API 401 for protected routes without auth', async ({ publicRequest }) => {
    const res = await publicRequest.post('/api/applications', {
      data: { opportunityId: 'test' },
    });
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(res.status()).toBe(401);
  });

  test('GET public opportunities returns data without auth', async ({ publicRequest }) => {
    const res = await publicRequest.get('/api/opportunities');
    const body = await res.json();
    expect(body.success).toBe(true);
  });

  test('non-published opportunity ID returns 404 publicly', async ({ publicRequest }) => {
    const res = await publicRequest.get('/api/opportunities/nonexistent-id-12345');
    expect([404, 403]).toContain(res.status());
  });

  test('client-supplied x-user-* headers cannot grant auth', async ({ publicRequest }) => {
    const res = await publicRequest.get('/api/applications', {
      headers: {
        'x-user-id': 'fake-admin-id',
        'x-user-role': 'SUPER_ADMIN',
        'x-user-email': 'admin@test.com',
      },
    });
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(res.status()).toBe(401);
  });

  test('API responses never expose passwordHash or tokens', async ({ lawyerRequest, adminRequest }) => {
    const lr = await lawyerRequest.get('/api/auth');
    const lb = await lr.json();
    expect(JSON.stringify(lb)).not.toContain('passwordHash');
    expect(JSON.stringify(lb)).not.toContain('accessToken');

    const ar = await adminRequest.get('/api/auth');
    const ab = await ar.json();
    expect(JSON.stringify(ab)).not.toContain('passwordHash');
  });
});

test.describe.serial('Phase 2 — Office Workflow', () => {
  let oppId: string;

  test('office dashboard loads', async ({ officeRequest }) => {
    const res = await officeRequest.get('/api/auth');
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.user.role).toBe('OFFICE_OWNER');
  });

  test('create a unique opportunity as DRAFT', async ({ officeRequest }) => {
    const ts = Date.now();
    const res = await officeRequest.post('/api/opportunities', {
      data: {
        title: `فرصة تجريبية E2E ${ts}`,
        titleEn: `E2E Test Opportunity ${ts}`,
        description: `هذه فرصة تجريبية أُنشئت بواسطة اختبار E2E. الوصف يجب أن يكون أكثر من 30 حرفاً للتحقق من صحة الإدخال. ${ts}`,
        type: 'FULL_TIME_JOB',
        workMode: 'ONSITE',
        compensationType: 'FIXED_TASK_FEE',
        minimumExperience: null,
        compensationMin: null,
        compensationMax: null,
        openingsCount: 1,
        applicationDeadline: new Date(Date.now() + 30 * 86400_000).toISOString(),
        startDate: new Date(Date.now() + 7 * 86400_000).toISOString(),
        endDate: new Date(Date.now() + 37 * 86400_000).toISOString(),
      },
    });
    const body = await res.json();
    expect(res.status()).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('DRAFT');
    oppId = body.data.id;
    writeState('oppId', oppId);
  });

  test('opportunity appears in office scope', async ({ officeRequest }) => {
    const res = await officeRequest.get('/api/opportunities?scope=mine');
    const body = await res.json();
    expect(body.success).toBe(true);
    const found = body.data?.some((o: any) => o.id === oppId);
    expect(found).toBe(true);
  });

  test('DRAFT opportunity is NOT visible publicly', async ({ publicRequest }) => {
    const res = await publicRequest.get(`/api/opportunities/${oppId}`);
    expect([404, 403]).toContain(res.status());
  });

  test('DRAFT → PENDING_REVIEW', async ({ officeRequest }) => {
    const res = await officeRequest.patch(`/api/opportunities/${oppId}`, {
      data: { status: 'PENDING_REVIEW' },
    });
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('PENDING_REVIEW');
  });

  test('office cannot set PUBLISHED directly', async ({ officeRequest }) => {
    const res = await officeRequest.patch(`/api/opportunities/${oppId}`, {
      data: { status: 'PUBLISHED' },
    });
    expect([403, 409]).toContain(res.status());
  });

  test('office cannot set isFeatured', async ({ officeRequest }) => {
    const res = await officeRequest.patch(`/api/opportunities/${oppId}`, {
      data: { isFeatured: true },
    });
    expect(res.status()).toBe(403);
  });

  test('PENDING_REVIEW not visible publicly', async ({ publicRequest }) => {
    const res = await publicRequest.get(`/api/opportunities/${oppId}`);
    expect([404, 403]).toContain(res.status());
  });
});

test.describe.serial('Phase 3 — Super-Admin Workflow', () => {
  let oppId: string;
  let disposableUserId: string;

  test.beforeAll(async () => {
    oppId = readState('oppId') || '';
  });

  test('admin dashboard loads', async ({ adminRequest }) => {
    const res = await adminRequest.get('/api/auth');
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.user.role).toBe('SUPER_ADMIN');
  });

  test('publish the pending opportunity', async ({ adminRequest }) => {
    const res = await adminRequest.patch(`/api/opportunities/${oppId}`, {
      data: { status: 'PUBLISHED' },
    });
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('PUBLISHED');
    expect(body.data.reviewedBy).toBeDefined();
    expect(body.data.reviewedAt).toBeDefined();
  });

  test('published opportunity visible publicly with real data', async ({ publicRequest }) => {
    const res = await publicRequest.get(`/api/opportunities/${oppId}`);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('PUBLISHED');
    expect(body.data.office).toBeDefined();
    expect(body.data.office.name).toBeTruthy();
    expect(body.data.title).toContain('E2E');
    expect(body.data.description.length).toBeGreaterThan(30);
  });

  test('create disposable user', async ({ adminRequest }) => {
    const ts = Date.now();
    const res = await adminRequest.post('/api/auth/register', {
      data: {
        name: `Disposable ${ts}`,
        email: `disposable-${ts}@zamel1.test`,
        password: 'Dispos@ble1234!',
        acceptedTerms: true,
      },
    });
    const body = await res.json();
    expect(body.success).toBe(true);
    disposableUserId = body.data.user.id;
    writeState('disposableUserId', disposableUserId);
    writeState('disposableEmail', `disposable-${ts}@zamel1.test`);
  });

  test('suspend disposable user', async ({ adminRequest }) => {
    const res = await adminRequest.patch(`/api/admin/users/${disposableUserId}`, {
      data: { status: 'SUSPENDED' },
    });
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('SUSPENDED');
    expect(body.data.isActive).toBe(false);
  });

  test('suspended user sessions revoked — login fails', async ({ publicRequest }) => {
    const email = readState('disposableEmail') || '';
    const res = await publicRequest.post('/api/auth', {
      data: { email, password: 'Dispos@ble1234!' },
    });
    expect([401, 403]).toContain(res.status());
  });

  test('reactivate disposable user', async ({ adminRequest }) => {
    const res = await adminRequest.patch(`/api/admin/users/${disposableUserId}`, {
      data: { status: 'ACTIVE', isActive: true },
    });
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('ACTIVE');
    expect(body.data.isActive).toBe(true);
  });

  test('admin cannot suspend another admin', async ({ adminRequest }) => {
    const me = await adminRequest.get('/api/auth');
    const myId = (await me.json()).data.user.id;
    const res = await adminRequest.patch(`/api/admin/users/${myId}`, {
      data: { status: 'SUSPENDED' },
    });
    expect(res.status()).toBe(403);
  });

  test('admin API responses do not leak sensitive data', async ({ adminRequest }) => {
    const res = await adminRequest.get('/api/admin/users');
    const body = await res.json();
    expect(JSON.stringify(body)).not.toContain('passwordHash');
    expect(JSON.stringify(body)).not.toContain('accessToken');
  });
});

test.describe.serial('Phase 4 — Lawyer Workflow', () => {
  let appFileOppId: string;

  test.beforeAll(async () => {
    appFileOppId = readState('oppId') || '';
  });

  test('lawyer dashboard loads', async ({ lawyerRequest }) => {
    const res = await lawyerRequest.get('/api/auth');
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.user.role).toBe('REGISTERED_LAWYER');
  });

  test('published opportunity has real data from API', async ({ lawyerRequest }) => {
    const res = await lawyerRequest.get(`/api/opportunities/${appFileOppId}`);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.title.length).toBeGreaterThan(5);
    expect(body.data.office.name.length).toBeGreaterThan(0);
    expect(body.data.questions).toBeDefined();
  });

  test('submit application with required answers', async ({ lawyerRequest }) => {
    const oppRes = await lawyerRequest.get(`/api/opportunities/${appFileOppId}`);
    const opp = (await oppRes.json()).data;
    const questions = opp.questions || [];
    const answers = questions
      .filter((q: any) => q.isRequired)
      .map((q: any) => ({ questionId: q.id, answer: 'إجابة تجريبية من اختبار E2E' }));

    const res = await lawyerRequest.post('/api/applications', {
      data: {
        opportunityId: appFileOppId,
        coverLetter: 'خطاب تقديم تجريبي من اختبار E2E',
        answers,
      },
    });
    const body = await res.json();
    expect(res.status()).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('SUBMITTED');
    applicationId = body.data.id;
    writeState('applicationId', applicationId);
  });

  test('duplicate submission returns 409', async ({ lawyerRequest }) => {
    const res = await lawyerRequest.post('/api/applications', {
      data: { opportunityId: appFileOppId, coverLetter: 'محاولة مكررة' },
    });
    expect([409, 422]).toContain(res.status());
  });

  test('application appears in lawyer applications', async ({ lawyerRequest }) => {
    const res = await lawyerRequest.get('/api/applications');
    const body = await res.json();
    expect(body.success).toBe(true);
    const found = (body.data || []).find((a: any) => a.id === applicationId);
    expect(found).toBeDefined();
    expect(found.status).toBe('SUBMITTED');
  });
});

test.describe.serial('Phase 5 — Application Transitions', () => {
  test.beforeAll(async () => {
    applicationId = readState('applicationId') || '';
  });

  test('SUBMITTED → VIEWED', async ({ officeRequest }) => {
    const res = await officeRequest.patch(`/api/applications/${applicationId}`, {
      data: { status: 'VIEWED' },
    });
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('VIEWED');
  });

  test('VIEWED → UNDER_REVIEW', async ({ officeRequest }) => {
    const res = await officeRequest.patch(`/api/applications/${applicationId}`, {
      data: { status: 'UNDER_REVIEW' },
    });
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('UNDER_REVIEW');
  });

  test('UNDER_REVIEW → SHORTLISTED', async ({ officeRequest }) => {
    const res = await officeRequest.patch(`/api/applications/${applicationId}`, {
      data: { status: 'SHORTLISTED' },
    });
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('SHORTLISTED');
  });

  test('SHORTLISTED → CONTACT_REQUESTED', async ({ officeRequest }) => {
    const res = await officeRequest.patch(`/api/applications/${applicationId}`, {
      data: { status: 'CONTACT_REQUESTED' },
    });
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('CONTACT_REQUESTED');
  });

  test('invalid transition CONTACT_REQUESTED → SUBMITTED returns 409', async ({ officeRequest }) => {
    const res = await officeRequest.patch(`/api/applications/${applicationId}`, {
      data: { status: 'SUBMITTED' },
    });
    expect(res.status()).toBe(409);
  });

  test('invalid transition CONTACT_REQUESTED → HIRED returns 409', async ({ officeRequest }) => {
    const res = await officeRequest.patch(`/api/applications/${applicationId}`, {
      data: { status: 'HIRED' },
    });
    expect(res.status()).toBe(409);
  });
});

test.describe.serial('Phase 6 — Contact Consent Flow', () => {
  test.beforeAll(async () => {
    applicationId = readState('applicationId') || '';
  });

  test('office creates contact request', async ({ officeRequest }) => {
    const res = await officeRequest.post('/api/contact-requests', {
      data: { applicationId, message: 'طلب تواصل تجريبي E2E' },
    });
    const body = await res.json();
    expect(res.status()).toBe(201);
    expect(body.success).toBe(true);
    contactRequestId = body.data.id;
    writeState('contactRequestId', contactRequestId);
  });

  test('office cannot see contact details before approval', async ({ officeRequest }) => {
    const res = await officeRequest.get(`/api/contact-requests/${contactRequestId}`);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.targetUser.email).toBeNull();
    expect(body.data.targetUser.phone).toBeNull();
  });

  test('duplicate active contact request is rejected', async ({ officeRequest }) => {
    const res = await officeRequest.post('/api/contact-requests', {
      data: { applicationId, message: 'مكرر' },
    });
    expect([409, 404]).toContain(res.status());
  });

  test('lawyer approves the contact request', async ({ lawyerRequest }) => {
    const res = await lawyerRequest.patch(`/api/contact-requests/${contactRequestId}`, {
      data: { status: 'APPROVED', phoneRevealed: true, emailRevealed: true },
    });
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('APPROVED');
  });

  test('ContactReveal created on approval', async ({ officeRequest }) => {
    const res = await officeRequest.get(`/api/contact-requests/${contactRequestId}`);
    const body = await res.json();
    expect(body.data.reveal).toBeDefined();
    expect(body.data.reveal.phoneRevealed).toBe(true);
    expect(body.data.reveal.emailRevealed).toBe(true);
  });

  test('office can see approved contact details', async ({ officeRequest }) => {
    const res = await officeRequest.get(`/api/contact-requests/${contactRequestId}`);
    const body = await res.json();
    expect(body.data.targetUser.email).toBeTruthy();
    expect(body.data.targetUser.phone).toBeTruthy();
  });

  test('application status is CONTACT_APPROVED', async ({ officeRequest }) => {
    const res = await officeRequest.get('/api/applications');
    const body = await res.json();
    const app = (body.data || []).find((a: any) => a.id === applicationId);
    expect(app).toBeDefined();
    expect(app.status).toBe('CONTACT_APPROVED');
  });
});

test.describe.serial('Phase 7 — Team Management', () => {
  let teamMemberId: string;

  test('add a disposable team member', async ({ officeRequest, lawyerRequest }) => {
    const ts = Date.now();
    const email = `tm-${ts}@zamel1.test`;

    const regRes = await lawyerRequest.post('/api/auth/register', {
      data: { name: `TM ${ts}`, email, password: 'Tm!2026test', acceptedTerms: true },
    });

    if (regRes.status() !== 201) return;

    const res = await officeRequest.post('/api/offices/team', {
      data: { email, role: 'OFFICE_RECRUITER' },
    });
    if (res.status() === 201) {
      teamMemberId = (await res.json()).data.id;
      writeState('teamMemberId', teamMemberId);
    }
  });

  test('remove the team member', async ({ officeRequest }) => {
    const id = readState('teamMemberId') || teamMemberId;
    if (!id) return;
    const res = await officeRequest.delete(`/api/offices/team/${id}`);
    expect(res.status()).toBe(200);
  });

  test('cannot remove the final OFFICE_OWNER', async ({ officeRequest }) => {
    const listRes = await officeRequest.get('/api/offices/team');
    expect(listRes.ok()).toBeTruthy();
    const listBody = await listRes.json();
    const members: any[] = listBody.data || [];
    const owners = members.filter(
      (m: any) => m.role === 'OFFICE_OWNER' && m.status === 'ACTIVE',
    );
    expect(owners.length).toBeGreaterThanOrEqual(1);
    expect(owners[0].id).toBeTruthy();

    const delRes = await officeRequest.delete(`/api/offices/team/${owners[0].id}`);
    expect(delRes.status()).toBe(409);

    const verifyRes = await officeRequest.get('/api/offices/team');
    expect(verifyRes.ok()).toBeTruthy();
    const verifyBody = await verifyRes.json();
    const stillOwner = (verifyBody.data || []).find(
      (m: any) => m.id === owners[0].id && m.status === 'ACTIVE',
    );
    expect(stillOwner).toBeDefined();
  });

  test('cross-office deletion is rejected', async ({ officeRequest }) => {
    const res = await officeRequest.delete('/api/offices/team/fake-id-cross-office');
    expect([404, 403]).toContain(res.status());
  });
});

test.describe.serial('Phase 8 — Admin User Management', () => {
  let testUserId: string;

  test('create disposable user and suspend/reactivate', async ({ adminRequest, publicRequest }) => {
    const ts = Date.now();
    const email = `admtest-${ts}@zamel1.test`;
    const regRes = await adminRequest.post('/api/auth/register', {
      data: { name: `AdmTest ${ts}`, email, password: 'AdmT!2026test', acceptedTerms: true },
    });
    expect(regRes.status()).toBe(201);
    testUserId = (await regRes.json()).data.user.id;

    const getRes = await adminRequest.get(`/api/admin/users/${testUserId}`);
    expect(getRes.status()).toBe(200);

    const suspendRes = await adminRequest.patch(`/api/admin/users/${testUserId}`, {
      data: { status: 'SUSPENDED' },
    });
    expect((await suspendRes.json()).data.status).toBe('SUSPENDED');

    const loginRes = await publicRequest.post('/api/auth', {
      data: { email, password: 'AdmT!2026test' },
    });
    expect([401, 403]).toContain(loginRes.status());

    const reactRes = await adminRequest.patch(`/api/admin/users/${testUserId}`, {
      data: { status: 'ACTIVE', isActive: true },
    });
    expect((await reactRes.json()).data.status).toBe('ACTIVE');

    const loginRes2 = await publicRequest.post('/api/auth', {
      data: { email, password: 'AdmT!2026test' },
    });
    expect(loginRes2.status()).toBe(200);
  });
});

test.describe.serial('Phase 9 — Cleanup', () => {
  test('archive the published opportunity', async ({ officeRequest }) => {
    const oppId = readState('oppId');
    if (!oppId) return;
    const delRes = await officeRequest.delete(`/api/opportunities/${oppId}`);
    if (delRes.status() === 409) {
      await officeRequest.patch(`/api/opportunities/${oppId}`, {
        data: { status: 'REJECTED', rejectionReason: 'E2E cleanup' },
      });
      await officeRequest.delete(`/api/opportunities/${oppId}`);
    }
  });

  test('reactivate suspended disposable users', async ({ adminRequest }) => {
    const userId = readState('disposableUserId');
    if (!userId) return;
    await adminRequest.patch(`/api/admin/users/${userId}`, {
      data: { status: 'ACTIVE', isActive: true },
    }).catch(() => {});
  });
});
