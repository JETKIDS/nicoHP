import { render, screen } from '@testing-library/react'
import { FormField } from '@/components/forms'

describe('FormField Component', () => {
  it('renders label and children', () => {
    render(
      <FormField label="Test Field">
        <input type="text" />
      </FormField>
    )
    
    expect(screen.getByText('Test Field')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('shows required indicator when required', () => {
    render(
      <FormField label="Required Field" required>
        <input type="text" />
      </FormField>
    )
    
    expect(screen.getByText('*')).toBeInTheDocument()
    expect(screen.getByText('*')).toHaveClass('text-red-500')
  })

  it('displays error message', () => {
    render(
      <FormField label="Test Field" error="This field is required">
        <input type="text" />
      </FormField>
    )
    
    expect(screen.getByText('This field is required')).toBeInTheDocument()
    expect(screen.getByText('This field is required')).toHaveClass('text-red-600')
  })

  it('displays help text', () => {
    render(
      <FormField label="Test Field" help="Enter your information here">
        <input type="text" />
      </FormField>
    )
    
    expect(screen.getByText('Enter your information here')).toBeInTheDocument()
    expect(screen.getByText('Enter your information here')).toHaveClass('text-gray-600')
  })

  it('applies error styling to label when error exists', () => {
    render(
      <FormField label="Test Field" error="Error message">
        <input type="text" />
      </FormField>
    )
    
    const label = screen.getByText('Test Field')
    expect(label).toHaveClass('text-red-700')
  })

  it('renders with custom className', () => {
    render(
      <FormField label="Test Field" className="custom-class">
        <input type="text" />
      </FormField>
    )
    
    const container = screen.getByText('Test Field').closest('div')
    expect(container).toHaveClass('custom-class')
  })
})