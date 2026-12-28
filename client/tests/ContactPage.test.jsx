import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ContactPage from '../src/pages/shared/ContactPage.jsx';
import { api } from '../src/api/client.js';

jest.mock('../src/api/client.js', () => ({ api: { post: jest.fn() } }));
jest.mock('../src/context/AuthContext.jsx', () => {
  const user = { name: 'A Teacher', email: 'teacher@example.org', role: 'teacher' };
  return { useAuth: () => ({ user }) };
});
jest.mock('../src/context/ToastContext.jsx', () => ({
  useToast: () => ({ success: jest.fn(), error: jest.fn() }),
}));

async function fillReport() {
  const user = userEvent.setup();
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ContactPage />
    </MemoryRouter>
  );
  expect(screen.getByLabelText(/Reply email/)).toHaveValue('teacher@example.org');
  expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled();
  await user.selectOptions(screen.getByLabelText(/Subject/), 'Report a problem');
  await user.type(screen.getByLabelText(/^Message/), 'Unable to publish a quiz.');
  await user.click(screen.getByRole('button', { name: 'Send message' }));
  return user;
}

test.each([
  ['accepted', /submitted your report for email delivery/],
  ['queued', /retry automatically/],
  ['disabled', /No email was sent/],
])('contact form shows an accurate %s receipt', async (emailStatus, statusText) => {
  api.post.mockResolvedValueOnce({ id: 'a123bcde-9999', emailStatus });
  const user = await fillReport();
  expect(api.post).toHaveBeenCalledWith('/contact', {
    name: 'A Teacher', email: 'teacher@example.org',
    subject: 'Report a problem', message: 'Unable to publish a quiz.',
  });
  expect(await screen.findByRole('status')).toHaveTextContent(statusText);
  expect(screen.getByText('Reference #A123BCDE')).toBeInTheDocument();
  await user.click(screen.getByText('Send another message'));
  expect(screen.getByLabelText(/^Message/)).toHaveValue('');
});

test('a failed submission leaves the original report available to edit', async () => {
  api.post.mockRejectedValueOnce(new Error('Server unavailable'));
  await fillReport();
  expect(await screen.findByRole('alert')).toHaveTextContent('Server unavailable');
  expect(screen.getByLabelText(/^Message/)).toHaveValue('Unable to publish a quiz.');
});
