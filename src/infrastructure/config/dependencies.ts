import { CategoryRepository } from '@/domain/repositories/CategoryRepository';
import { CategoryRepository as CategoryRepositoryImpl } from '@/infrastructure/repositories/CategoryRepository';
import { GetFilteredCategoriesUseCase } from '@/application/useCases/categories/GetFilteredCategoriesUseCase';
import { GetCategoryByIdUseCase } from '@/application/useCases/categories/GetCategoryByIdUseCase';
import { GetCategoryWithPuppiesUseCase } from '@/application/useCases/categories/GetCategoryWithPuppiesUseCase';
import { GetAllCategoriesUseCase } from '@/application/useCases/categories/GetAllCategoriesUseCase';
import { CreateCategoryUseCase } from '@/application/useCases/categories/CreateCategoryUseCase';
import { UpdateCategoryUseCase } from '@/application/useCases/categories/UpdateCategoryUseCase';
import { DeleteCategoryUseCase } from '@/application/useCases/categories/DeleteCategoryUseCase';

export const categoryRepository: CategoryRepository =
  new CategoryRepositoryImpl();

export const getFilteredCategoriesUseCase = new GetFilteredCategoriesUseCase(
  categoryRepository
);

export const getCategoryByIdUseCase = new GetCategoryByIdUseCase(
  categoryRepository
);
export const getCategoryWithPuppiesUseCase = new GetCategoryWithPuppiesUseCase(
  categoryRepository
);
export const getAllCategoriesUseCase = new GetAllCategoriesUseCase(
  categoryRepository
);
export const createCategoryUseCase = new CreateCategoryUseCase(
  categoryRepository
);
export const updateCategoryUseCase = new UpdateCategoryUseCase(
  categoryRepository
);
export const deleteCategoryUseCase = new DeleteCategoryUseCase(
  categoryRepository
);
