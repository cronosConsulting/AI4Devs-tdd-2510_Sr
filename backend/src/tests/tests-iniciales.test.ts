import { validateCandidateData } from '../application/validator';
import { addCandidate } from '../application/services/candidateService';
import { Candidate } from '../domain/models/Candidate';
import { jest } from '@jest/globals';

// Mock del modelo Candidate
jest.mock('../domain/models/Candidate', () => {
  return {
    Candidate: jest.fn().mockImplementation(() => ({
      save: jest.fn(),
      education: [],
      workExperience: [],
      resumes: [],
    })),
  };
});

// Mock de los otros modelos
jest.mock('../domain/models/Education', () => ({
  Education: jest.fn().mockImplementation(() => ({ save: jest.fn() })),
}));

jest.mock('../domain/models/WorkExperience', () => ({
  WorkExperience: jest.fn().mockImplementation(() => ({ save: jest.fn() })),
}));

jest.mock('../domain/models/Resume', () => ({
  Resume: jest.fn().mockImplementation(() => ({ save: jest.fn() })),
}));

describe('Validación de datos de candidato', () => {
  it('acepta un candidato válido con datos mínimos', () => {
    const candidate = { firstName: 'Juan', lastName: 'Pérez', email: 'juan@example.com' };
    expect(() => validateCandidateData(candidate)).not.toThrow();
  });

  it('acepta un candidato válido con todos los campos opcionales', () => {
    const candidate = {
      firstName: 'María',
      lastName: 'López',
      email: 'maria@example.com',
      phone: '612345678',
      address: 'Calle Falsa 123',
      educations: [
        { institution: 'UNI', title: 'Grado', startDate: '2020-01-01', endDate: '2024-01-01' },
      ],
      workExperiences: [
        {
          company: 'Empresa',
          position: 'Dev',
          description: 'Desc',
          startDate: '2021-01-01',
          endDate: '2022-01-01',
        },
      ],
      cv: { filePath: '/tmp/cv.pdf', fileType: 'pdf' },
    };
    expect(() => validateCandidateData(candidate)).not.toThrow();
  });

  it('rechaza un nombre demasiado corto', () => {
    const candidate = { firstName: 'J', lastName: 'Pérez', email: 'juan@example.com' };
    expect(() => validateCandidateData(candidate)).toThrow('Invalid name');
  });

  it('rechaza un nombre con caracteres inválidos', () => {
    const candidate = { firstName: 'Juan1', lastName: 'Pérez', email: 'juan@example.com' };
    expect(() => validateCandidateData(candidate)).toThrow('Invalid name');
  });

  it('rechaza un email inválido', () => {
    const candidate = { firstName: 'Juan', lastName: 'Pérez', email: 'correo-invalido' };
    expect(() => validateCandidateData(candidate)).toThrow('Invalid email');
  });

  it('rechaza un teléfono inválido', () => {
    const candidate = { firstName: 'Juan', lastName: 'Pérez', email: 'juan@example.com', phone: '512345678' };
    expect(() => validateCandidateData(candidate)).toThrow('Invalid phone');
  });

  it('rechaza una fecha con formato incorrecto', () => {
    const candidate = {
      firstName: 'Juan',
      lastName: 'Pérez',
      email: 'juan@example.com',
      educations: [{ institution: 'UNI', title: 'Grado', startDate: '01-01-2020' }],
    };
    expect(() => validateCandidateData(candidate)).toThrow('Invalid date');
  });
});

describe('Guardado de candidato en base de datos', () => {
  let mockSave: jest.MockedFunction<() => Promise<any>>;
  const CandidateMock = Candidate as unknown as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    // Configurar el mock de save para cada test
    mockSave = jest.fn() as jest.MockedFunction<() => Promise<any>>;
    CandidateMock.mockImplementation(() => ({
      save: mockSave,
      education: [],
      workExperience: [],
      resumes: [],
    }) as any);
  });

  it('guarda un candidato correctamente y retorna el candidato con ID', async () => {
    mockSave.mockResolvedValue({
      id: 1,
      firstName: 'Juan',
      lastName: 'Pérez',
      email: 'juan@example.com',
    });

    const candidateData = { firstName: 'Juan', lastName: 'Pérez', email: 'juan@example.com' };
    const result = await addCandidate(candidateData);

    expect(Candidate).toHaveBeenCalledWith(candidateData);
    expect(mockSave).toHaveBeenCalled();
    expect(result).toMatchObject({ id: 1, firstName: 'Juan', lastName: 'Pérez', email: 'juan@example.com' });
  });

  it('lanza error si el email ya existe (P2002)', async () => {
    const error = { code: 'P2002' };
    mockSave.mockRejectedValue(error);

    const candidateData = { firstName: 'Juan', lastName: 'Pérez', email: 'juan@example.com' };

    await expect(addCandidate(candidateData)).rejects.toThrow('The email already exists in the database');
    expect(mockSave).toHaveBeenCalled();
  });

  it('lanza error si falla la validación antes de guardar', async () => {
    const candidateData = { firstName: '', lastName: 'Pérez', email: 'juan@example.com' };

    await expect(addCandidate(candidateData)).rejects.toThrow('Invalid name');
    expect(mockSave).not.toHaveBeenCalled();
  });
});