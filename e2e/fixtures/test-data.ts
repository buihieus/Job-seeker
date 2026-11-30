export const TEST_DATA = {
  ADMIN: {
    email: 'admin@gmail.com',
    password: 'INIT_PASSWORD' in process.env ? process.env.INIT_PASSWORD : '123456',
    name: "I'm admin"
  },
  CANDIDATE: {
    email: 'user@gmail.com',
    password: '123456',
    name: "I'm normal user"
  },
  NEW_USER: () => {
    const timestamp = Date.now();
    return {
      name: `Playwright User ${timestamp}`,
      email: `candidate_${timestamp}@gmail.com`,
      password: 'Password123!',
      age: 26,
      gender: 'male' as const,
      address: 'Hà Nội'
    };
  }
};

