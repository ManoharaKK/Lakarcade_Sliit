'use client'
import React, { useState, useEffect } from 'react'
import { FiEye, FiEdit, FiTrash2 } from 'react-icons/fi'
import NFTForm from '@/components/NFT/NFTForm'
import { toast } from 'react-toastify'

interface NFTProductData {
  _id: string
  name: string
  description: string
  price: number
  image: string
  collectionName: string
  rarity: string
  createdAt: string
  updatedAt: string
}

function NFTProduct() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    collection: '',
    rarity: ''
  })
  const [products, setProducts] = useState<NFTProductData[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<NFTProductData | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editData, setEditData] = useState<any>({})
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:4000/api/nft-products')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setProducts(data.data || [])
        }
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    try {
      const response = await fetch(`http://localhost:4000/api/nft-products/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        alert('Product deleted successfully!')
        fetchProducts()
      } else {
        alert('Failed to delete product')
      }
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Failed to delete product. Please check your connection.')
    }
  }

  const handleEditClick = (product: NFTProductData) => {
    setSelectedProduct(product)
    setIsEditMode(true)
    setEditData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || 0,
      image: product.image || '',
      collectionName: product.collectionName || '',
      rarity: product.rarity || ''
    })
    setShowModal(true)
  }

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    })
  }

  const handleSaveEdit = async () => {
    if (!selectedProduct) return

    try {
      const response = await fetch(`http://localhost:4000/api/nft-products/${selectedProduct._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...editData,
          price: parseFloat(editData.price.toString())
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        try {
          const errorData = JSON.parse(errorText)
          alert(`Failed to update product: ${errorData.message || 'Server error'}`)
        } catch {
          alert(`Failed to update product: ${response.status} ${response.statusText}`)
        }
        return
      }

      const data = await response.json()

      if (data.success) {
        alert('Product updated successfully!')
        setIsEditMode(false)
        fetchProducts()
        setSelectedProduct(data.data)
      } else {
        alert(`Failed to update product: ${data.message}`)
      }
    } catch (error) {
      console.error('Error updating product:', error)
      alert('Failed to update product. Please check your connection.')
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleImageSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB. Please compress the image or choose a smaller file.')
        return
      }

      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64String = reader.result as string
        
        // Compress image if it's too large
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          let width = img.width
          let height = img.height
          
          // Resize if image is too large (max 1920x1920)
          const maxDimension = 1920
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = (height / width) * maxDimension
              width = maxDimension
            } else {
              width = (width / height) * maxDimension
              height = maxDimension
            }
          }
          
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          ctx?.drawImage(img, 0, 0, width, height)
          
          // Convert to base64 with quality compression
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8)
          setImagePreview(compressedBase64)
          setFormData({
            ...formData,
            image: compressedBase64
          })
        }
        img.src = base64String
      }
      reader.readAsDataURL(file)
    } else {
      alert('Please select a valid image file')
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleImageSelect(file)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) {
      handleImageSelect(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (!formData.image) {
        alert('Please upload an image')
        return
      }

      const response = await fetch('http://localhost:4000/api/nft-products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          image: formData.image, // This will be the base64 string
          collectionName: formData.collection, // Map collection to collectionName
          rarity: formData.rarity,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        try {
          const errorData = JSON.parse(errorText)
          alert(`Failed to save NFT product: ${errorData.message || 'Server error'}`)
        } catch {
          alert(`Failed to save NFT product: ${response.status} ${response.statusText}`)
        }
        return
      }

      const data = await response.json()

      if (data.success) {
        alert('NFT Product saved successfully!')
        setFormData({ name: '', description: '', price: '', image: '', collection: '', rarity: '' })
        setImageFile(null)
        setImagePreview('')
        fetchProducts() // Refresh the table
      } else {
        alert(`Failed to save NFT product: ${data.message}`)
      }
    } catch (error) {
      console.error('Error saving NFT product:', error)
      alert('Failed to save NFT product. Please check your connection.')
    }
  }

  const handleArtisansFormSubmit = (data: unknown) => {
    console.log('Artisans NFT form submitted:', data)
    toast.success('NFT created successfully!')
  }

  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-[#F6E7CA]/40  p-6">
        <h2 className="text-xl font-semibold text-blackbrown mb-4">Create Heritage NFT (Artisans Form)</h2>
        <p className="text-blackbrown/70 text-sm mb-6">
          Mint a heritage NFT on the blockchain. This is the same form used on the Artisans page.
        </p>
        <NFTForm onSubmit={handleArtisansFormSubmit} />
      </section>
    </div>
  )
}

export default NFTProduct

