import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AuthPage from '../src/pages/auth/AuthPage.jsx';

const mockLogin = jest.fn();
const mockRegister = jest.fn();
const mockNavigate = jest.fn();

jest.mock('../src/context/AuthContext.jsx', () => ({
  useAuth: () => ({
    login: mockLogin,
    register: mockRegister,
  }),
}));

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

function renderAuthPage(mode) {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthPage mode={mode} />
    </MemoryRouter>
  );
}

async function fillValidSignUpForm(user, overrides = {}) {
  const values = {
    firstName: 'Waqas',
    lastName: 'Ahmad',
    email: 'waqas@gmail.com',
    password: 'StrongPassword!1',
    confirmPassword: 'StrongPassword!1',
    ...overrides,
  };

  if (values.firstName) {
    await user.type(screen.getByLabelText('First name'), values.firstName);
  }
  if (values.lastName) {
    await user.type(screen.getByLabelText('Last name'), values.lastName);
  }
  if (values.email) {
    await user.type(screen.getByLabelText('Email'), values.email);
  }
  if (values.password) {
    await user.type(screen.getByLabelText('New password'), values.password);
  }
  if (values.confirmPassword) {
    await user.type(screen.getByLabelText('Confirm password'), values.confirmPassword);
  }
}

describe('AuthPage - Login Form', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders login form fields, demo accounts, and navigation links', () => {
    renderAuthPage('login');

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try as student' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try as teacher' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign Up' })).toHaveAttribute('href', '/register');
    expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/contact');

    expect(screen.queryByLabelText('First name')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Last name')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Confirm password')).not.toBeInTheDocument();
  });

  test('toggles password visibility when clicking eye icon button', async () => {
    const user = userEvent.setup();
    renderAuthPage('login');

    const passwordInput = screen.getByLabelText('Password');
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('submits email and password and navigates student to /dashboard', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValueOnce({ role: 'student' });

    renderAuthPage('login');

    await user.type(screen.getByLabelText('Email'), 'student@quiz.com');
    await user.type(screen.getByLabelText('Password'), 'student123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('student@quiz.com', 'student123');
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  test('navigates teacher to /teacher/quizzes on successful login', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValueOnce({ role: 'teacher' });

    renderAuthPage('login');

    await user.type(screen.getByLabelText('Email'), 'teacher@quiz.com');
    await user.type(screen.getByLabelText('Password'), 'teacher123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('teacher@quiz.com', 'teacher123');
      expect(mockNavigate).toHaveBeenCalledWith('/teacher/quizzes');
    });
  });

  test('displays error alert when login fails', async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValueOnce(new Error('Invalid email or password'));

    renderAuthPage('login');

    await user.type(screen.getByLabelText('Email'), 'wrong@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('logs in via demo account buttons', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValueOnce({ role: 'student' });
    mockLogin.mockResolvedValueOnce({ role: 'teacher' });

    renderAuthPage('login');

    await user.click(screen.getByRole('button', { name: 'Try as student' }));
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('student@quiz.com', 'student123');
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });

    await user.click(screen.getByRole('button', { name: 'Try as teacher' }));
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('teacher@quiz.com', 'teacher123');
      expect(mockNavigate).toHaveBeenCalledWith('/teacher/quizzes');
    });
  });

  test('disables submit and demo buttons while login request is in flight', async () => {
    const user = userEvent.setup();
    let resolveLogin;
    mockLogin.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveLogin = resolve;
      })
    );

    renderAuthPage('login');

    await user.type(screen.getByLabelText('Email'), 'student@quiz.com');
    await user.type(screen.getByLabelText('Password'), 'student123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    const submitBtn = screen.getByRole('button', { name: 'Please wait…' });
    expect(submitBtn).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Try as student' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Try as teacher' })).toBeDisabled();

    resolveLogin({ role: 'student' });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });
});

describe('AuthPage - Sign Up Form', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders sign up form fields, role selector, and password rules', () => {
    renderAuthPage('register');

    expect(screen.getByRole('heading', { name: 'Sign Up' })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Account type' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'I am a student' })).toHaveClass('active');
    expect(screen.getByRole('button', { name: 'I am a teacher' })).not.toHaveClass('active');
    expect(screen.getByLabelText('First name')).toBeInTheDocument();
    expect(screen.getByLabelText('Last name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('New password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm password')).toBeInTheDocument();
    expect(screen.getByText('At least 12 characters (0/12)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign Up' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
  });

  test('validates empty required fields step by step', async () => {
    const user = userEvent.setup();
    renderAuthPage('register');

    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter your first name.');

    await user.type(screen.getByLabelText('First name'), 'Waqas');
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter your last name.');

    await user.type(screen.getByLabelText('Last name'), 'Ahmad');
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter your email address.');

    await user.type(screen.getByLabelText('Email'), 'waqas@gmail.com');
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a password.');

    expect(mockRegister).not.toHaveBeenCalled();
  });

  test.each(['student', 'teacher'])('rejects a non-Gmail signup for a %s', async role => {
    const user = userEvent.setup();
    renderAuthPage('register');
    await user.click(screen.getByRole('button', { name: 'I am a ' + role }));
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(/@gmail.com/);
    await fillValidSignUpForm(user, { email: 'person@quiz.com' });
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Use a valid @gmail.com address to sign up.');
    expect(mockRegister).not.toHaveBeenCalled();
  });

  test('validates first name and last name cannot contain numbers or special characters', async () => {
    const user = userEvent.setup();
    renderAuthPage('register');

    await user.type(screen.getByLabelText('First name'), 'Ali123');
    expect(
      screen.getByText('First name must contain only letters (no numbers or special characters allowed).')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'First name must contain only letters (no numbers or special characters allowed).'
    );

    await user.clear(screen.getByLabelText('First name'));
    await user.type(screen.getByLabelText('First name'), 'Ali@1');
    expect(
      screen.getAllByText('First name must contain only letters (no numbers or special characters allowed).').length
    ).toBeGreaterThanOrEqual(1);

    await user.clear(screen.getByLabelText('First name'));
    await user.type(screen.getByLabelText('First name'), 'Ali');
    await user.type(screen.getByLabelText('Last name'), 'Khan!');
    expect(screen.getByText('Last name cannot contain special characters. Only letters are allowed.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Last name cannot contain special characters. Only letters are allowed.');

    expect(mockRegister).not.toHaveBeenCalled();
  });

  test('enforces all password complexity rules before submission', async () => {
    const user = userEvent.setup();
    renderAuthPage('register');

    await user.type(screen.getByLabelText('First name'), 'Waqas');
    await user.type(screen.getByLabelText('Last name'), 'Ahmad');
    await user.type(screen.getByLabelText('Email'), 'waqas@gmail.com');

    // Too short
    await user.type(screen.getByLabelText('New password'), 'Short!1');
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Password must be at least 12 characters long.');

    // Missing uppercase
    await user.clear(screen.getByLabelText('New password'));
    await user.type(screen.getByLabelText('New password'), 'alllowercase!1');
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password cannot be only lowercase. It must include at least one uppercase letter (A-Z).'
    );

    // Missing lowercase
    await user.clear(screen.getByLabelText('New password'));
    await user.type(screen.getByLabelText('New password'), 'ALLUPPERCASE!1');
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password must contain at least one lowercase letter (a-z).'
    );

    // Missing special character
    await user.clear(screen.getByLabelText('New password'));
    await user.type(screen.getByLabelText('New password'), 'NoSpecialChar12');
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password must contain at least one special character (e.g. !@#$%^&*).'
    );

    expect(mockRegister).not.toHaveBeenCalled();
  });

  test('validates confirm password required and matching', async () => {
    const user = userEvent.setup();
    renderAuthPage('register');

    await fillValidSignUpForm(user, { confirmPassword: '' });
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please confirm your password.');

    await user.type(screen.getByLabelText('Confirm password'), 'DifferentPass!1');
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.');

    await user.clear(screen.getByLabelText('Confirm password'));
    await user.type(screen.getByLabelText('Confirm password'), 'StrongPassword!1');
    expect(screen.getByText('Passwords match ✓')).toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  test('submits valid student registration payload and navigates to /dashboard', async () => {
    const user = userEvent.setup();
    mockRegister.mockResolvedValueOnce({ role: 'student' });

    renderAuthPage('register');

    await fillValidSignUpForm(user, {
      firstName: '  Waqas ',
      lastName: ' Ahmad ',
      email: ' Waqas@GMAIL.COM ',
    });
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        firstName: 'Waqas',
        lastName: 'Ahmad',
        name: 'Waqas Ahmad',
        email: 'waqas@gmail.com',
        password: 'StrongPassword!1',
        confirmPassword: 'StrongPassword!1',
        role: 'student',
      });
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  test('allows switching role to teacher and navigates to /teacher/quizzes on registration', async () => {
    const user = userEvent.setup();
    mockRegister.mockResolvedValueOnce({ role: 'teacher' });

    renderAuthPage('register');

    await user.click(screen.getByRole('button', { name: 'I am a teacher' }));
    expect(screen.getByRole('button', { name: 'I am a teacher' })).toHaveClass('active');

    await fillValidSignUpForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'teacher',
        })
      );
      expect(mockNavigate).toHaveBeenCalledWith('/teacher/quizzes');
    });
  });

  test('displays server error message when registration fails', async () => {
    const user = userEvent.setup();
    mockRegister.mockRejectedValueOnce(new Error('Email already in use'));

    renderAuthPage('register');

    await fillValidSignUpForm(user);
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email already in use');
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('toggles visibility independently for New password and Confirm password', async () => {
    const user = userEvent.setup();
    renderAuthPage('register');

    const toggleButtons = screen.getAllByRole('button', { name: 'Show password' });
    expect(toggleButtons).toHaveLength(2);

    await user.click(toggleButtons[0]);
    expect(screen.getByLabelText('New password')).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText('Confirm password')).toHaveAttribute('type', 'password');

    await user.click(toggleButtons[1]);
    expect(screen.getByLabelText('Confirm password')).toHaveAttribute('type', 'text');
  });
});
