import React, { useState, useRef } from 'react';
import { Plus, Trash2, Printer } from 'lucide-react';
import logoImage from './logo.png';

const InvoiceGenerator = () => {
    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');
    const [customerCity, setCustomerCity] = useState('');
    const [deliveryType, setDeliveryType] = useState('delivery');
    const [customDeliveryFee, setCustomDeliveryFee] = useState(0);
    const [invoiceNumber, setInvoiceNumber] = useState('INV-001');
    const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
    const [items, setItems] = useState([
        { id: 1, name: '', price: 0, quantity: 1, discount: 0, discountType: 'none', customName: '' }
    ]);
    const [discountType, setDiscountType] = useState('none');
    const [discountValue, setDiscountValue] = useState(0);
    const [discountDescription, setDiscountDescription] = useState('');

    const predefinedItems = [
        { name: 'Product A', price: 25.00 },
        { name: 'Product B', price: 45.00 },
        { name: 'Service A', price: 75.00 },
        { name: 'Service B', price: 100.00 },
        { name: 'Consultation', price: 150.00 },
        { name: 'Custom Item', price: 0 }
    ];

    const invoiceRef = useRef();

    const addItem = () => {
        const newItem = {
            id: Date.now(),
            name: '',
            price: 0,
            quantity: 1,
            discount: 0,
            discountType: 'none',
            customName: ''
        };
        setItems([...items, newItem]);
    };

    const removeItem = (id) => {
        if (items.length > 1) {
            setItems(items.filter(item => item.id !== id));
        }
    };

    const updateItem = (id, field, value) => {
        setItems(items.map(item =>
            item.id === id ? { ...item, [field]: value } : item
        ));
    };

    const handleItemSelect = (id, selectedItemName) => {
        const selectedItem = predefinedItems.find(item => item.name === selectedItemName);
        if (selectedItem) {
            setItems(items.map(item => {
                if (item.id === id) {
                    return {
                        ...item,
                        name: selectedItem.name,
                        price: selectedItem.price,
                        customName: selectedItem.name !== 'Custom Item' ? '' : item.customName
                    };
                }
                return item;
            }));
        }
    };

    const calculateSubtotal = () => {
        return items.reduce((sum, item) => {
            const itemTotal = item.price * item.quantity;
            let itemDiscount = 0;

            if (item.discountType === 'percentage') {
                itemDiscount = itemTotal * (item.discount / 100);
            } else if (item.discountType === 'fixed') {
                itemDiscount = Math.min(item.discount, itemTotal);
            }

            return sum + (itemTotal - itemDiscount);
        }, 0);
    };

    const calculateItemsDiscount = () => {
        return items.reduce((sum, item) => {
            const itemTotal = item.price * item.quantity;
            let itemDiscount = 0;

            if (item.discountType === 'percentage') {
                itemDiscount = itemTotal * (item.discount / 100);
            } else if (item.discountType === 'fixed') {
                itemDiscount = Math.min(item.discount, itemTotal);
            }

            return sum + itemDiscount;
        }, 0);
    };

    const getDeliveryFee = () => {
        if (deliveryType === 'pickup') return 0;
        if (deliveryType === 'custom') return customDeliveryFee;
        if (customerCity === 'Phnom Penh') return 3;
        if (customerCity === 'Siem Reap') return 5;
        return 0;
    };

    const calculateDiscount = () => {
        const rawSubtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        switch (discountType) {
            case 'percentage':
                return rawSubtotal * (discountValue / 100);
            case 'fixed':
                return Math.min(discountValue, rawSubtotal);
            case 'buy2get1':
                let totalDiscount = 0;
                items.forEach(item => {
                    const freeItems = Math.floor(item.quantity / 3);
                    totalDiscount += freeItems * item.price;
                });
                return totalDiscount;
            case 'buy1get1':
                let buy1get1Discount = 0;
                items.forEach(item => {
                    const freeItems = Math.floor(item.quantity / 2);
                    buy1get1Discount += freeItems * item.price;
                });
                return buy1get1Discount;
            case 'buy3get2':
                let buy3get2Discount = 0;
                items.forEach(item => {
                    const groupsOfFive = Math.floor(item.quantity / 5);
                    buy3get2Discount += groupsOfFive * 2 * item.price;
                });
                return buy3get2Discount;
            default:
                return 0;
        }
    };

    const calculateTotal = () => {
        const rawSubtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const itemsDiscount = calculateItemsDiscount();
        const globalDiscount = calculateDiscount();
        const deliveryFee = getDeliveryFee();
        return rawSubtotal - itemsDiscount - globalDiscount + deliveryFee;
    };

    const printInvoice = () => {
        const printContent = invoiceRef.current;
        const originalContent = document.body.innerHTML;

        document.body.innerHTML = printContent.outerHTML;

        const style = document.createElement('style');
        style.textContent = `
            @page {
                size: A4;
                margin: 10mm;
            }
            @media print {
                body { 
                    margin: 0; 
                    padding: 0;
                    font-family: 'Montserrat', sans-serif;
                    background: white !important;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }
                .no-print { 
                    display: none !important; 
                }
                .print-full-width { 
                    width: 100% !important; 
                    max-width: none !important; 
                    margin: 0 !important;
                    box-shadow: none !important;
                    border-radius: 0 !important;
                }
                html, body {
                    height: 100%;
                    overflow: hidden;
                }
            }
        `;
        document.head.appendChild(style);

        window.print();
        document.body.innerHTML = originalContent;
    };

    const rawSubtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemsDiscount = calculateItemsDiscount();
    const subtotal = calculateSubtotal();
    const globalDiscount = calculateDiscount();
    const deliveryFee = getDeliveryFee();
    const total = calculateTotal();

    return (
        <div className="min-h-screen bg-gray-100 py-8 px-4 font-sans">
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap');
                body {
                    font-family: 'Montserrat', sans-serif;
                }
            `}</style>

            <div className="max-w-4xl mx-auto">
                <div className="mb-6 no-print">
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h1 className="text-2xl font-bold text-gray-800 mb-4">Invoice Generator</h1>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                                <input
                                    type="text"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter customer name"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Email</label>
                                <input
                                    type="email"
                                    value={customerEmail}
                                    onChange={(e) => setCustomerEmail(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter customer email"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Phone</label>
                                <input
                                    type="tel"
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter customer phone"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Address</label>
                                <input
                                    type="text"
                                    value={customerAddress}
                                    onChange={(e) => setCustomerAddress(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter customer address"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Customer City</label>
                                <select
                                    value={customerCity}
                                    onChange={(e) => setCustomerCity(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select city...</option>
                                    <option value="Phnom Penh">Phnom Penh</option>
                                    <option value="Siem Reap">Siem Reap</option>
                                    <option value="Other">Other City</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Fulfillment Method</label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        value="delivery"
                                        checked={deliveryType === 'delivery'}
                                        onChange={(e) => setDeliveryType(e.target.value)}
                                        className="mr-2 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-gray-700">
                                        Delivery by City
                                        {customerCity === 'Phnom Penh' && ' (+$3)'}
                                        {customerCity === 'Siem Reap' && ' (+$5)'}
                                        {customerCity === 'Other' && ' (Free)'}
                                    </span>
                                </label>
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        value="custom"
                                        checked={deliveryType === 'custom'}
                                        onChange={(e) => setDeliveryType(e.target.value)}
                                        className="mr-2 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-gray-700">Custom Delivery Fee</span>
                                </label>
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        value="pickup"
                                        checked={deliveryType === 'pickup'}
                                        onChange={(e) => setDeliveryType(e.target.value)}
                                        className="mr-2 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-gray-700">Pickup (Free)</span>
                                </label>
                            </div>

                            {deliveryType === 'custom' && (
                                <div className="mt-3">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Custom Delivery Fee ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={customDeliveryFee}
                                        onChange={(e) => setCustomDeliveryFee(parseFloat(e.target.value) || 0)}
                                        className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="0.00"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                            <h3 className="text-lg font-semibold text-gray-800 mb-3">Global Discount Settings</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Discount Type</label>
                                    <select
                                        value={discountType}
                                        onChange={(e) => {
                                            setDiscountType(e.target.value);
                                            setDiscountValue(0);
                                            setDiscountDescription('');
                                        }}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="none">No Discount</option>
                                        <option value="percentage">Percentage (%)</option>
                                        <option value="fixed">Fixed Amount ($)</option>
                                        <option value="buy1get1">Buy 1 Get 1 Free</option>
                                        <option value="buy2get1">Buy 2 Get 1 Free</option>
                                        <option value="buy3get2">Buy 3 Get 2 Free</option>
                                    </select>
                                </div>

                                {(discountType === 'percentage' || discountType === 'fixed') && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {discountType === 'percentage' ? 'Percentage (%)' : 'Amount ($)'}
                                        </label>
                                        <input
                                            type="number"
                                            step={discountType === 'percentage' ? '1' : '0.01'}
                                            min="0"
                                            max={discountType === 'percentage' ? '100' : undefined}
                                            value={discountValue}
                                            onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder={discountType === 'percentage' ? '10' : '50.00'}
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                                    <input
                                        type="text"
                                        value={discountDescription}
                                        onChange={(e) => setDiscountDescription(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="e.g., Holiday Sale, Loyalty Discount"
                                    />
                                </div>
                            </div>

                            {discountType !== 'none' && (
                                <div className="mt-3 p-3 bg-blue-50 rounded-md">
                                    <p className="text-sm text-blue-800">
                                        <strong>Current Discount:</strong>
                                        {discountType === 'percentage' && ` ${discountValue}% off`}
                                        {discountType === 'fixed' && ` $${discountValue} off`}
                                        {discountType === 'buy1get1' && ' Buy 1 Get 1 Free on all items'}
                                        {discountType === 'buy2get1' && ' Buy 2 Get 1 Free on all items'}
                                        {discountType === 'buy3get2' && ' Buy 3 Get 2 Free on all items'}
                                        {globalDiscount > 0 && ` (Savings: $${globalDiscount.toFixed(2)})`}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div ref={invoiceRef} className="bg-white rounded-lg shadow-lg print-full-width">
                    <div className="border-b-2 border-gray-200 p-8">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center space-x-6">
                                <div className="flex items-center justify-center">
                                    <img
                                        src={logoImage}
                                        alt="Company Logo"
                                        className="w-16 h-16 object-contain"
                                    />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-800">Your Business Name</h1>
                                    <p className="text-gray-600">123 Business Street</p>
                                    <p className="text-gray-600">City, State 12345</p>
                                    <p className="text-gray-600">Phone: (555) 123-4567</p>
                                    <p className="text-gray-600">Email: info@yourbusiness.com</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <h2 className="text-2xl font-bold text-gray-800">INVOICE</h2>
                                <div className="mt-4">
                                    <p className="text-gray-600">Invoice Number:</p>
                                    <input
                                        type="text"
                                        value={invoiceNumber}
                                        onChange={(e) => setInvoiceNumber(e.target.value)}
                                        className="no-print w-full px-2 py-1 border border-gray-300 rounded-md text-right font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <span className="print-only font-semibold">{invoiceNumber}</span>
                                </div>
                                <div className="mt-2">
                                    <p className="text-gray-600">Date:</p>
                                    <input
                                        type="date"
                                        value={invoiceDate}
                                        onChange={(e) => setInvoiceDate(e.target.value)}
                                        className="no-print w-full px-2 py-1 border border-gray-300 rounded-md text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <span className="print-only">{invoiceDate}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8">
                        <div className="mb-8">
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">
                                {deliveryType === 'pickup' ? 'Pickup Details:' : 'Delivery Details:'}
                            </h3>
                            <div className="text-gray-700">
                                <p className="font-semibold">{customerName || 'Customer Name'}</p>
                                <p>{customerEmail}</p>
                                <p>{customerPhone}</p>
                                {deliveryType === 'delivery' && (
                                    <>
                                        <p>{customerAddress}</p>
                                        <p className="font-semibold text-blue-600">
                                            {customerCity} (Delivery)
                                        </p>
                                    </>
                                )}
                                {deliveryType === 'custom' && (
                                    <>
                                        <p>{customerAddress}</p>
                                        <p className="font-semibold text-blue-600">Custom Delivery</p>
                                    </>
                                )}
                                {deliveryType === 'pickup' && (
                                    <p className="font-semibold text-green-600">Customer Pickup</p>
                                )}
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                <tr className="border-b-2 border-gray-200">
                                    <th className="text-left py-3 px-2 font-semibold text-gray-700">Item</th>
                                    <th className="text-right py-3 px-2 font-semibold text-gray-700">Price</th>
                                    <th className="text-center py-3 px-2 font-semibold text-gray-700">Qty</th>
                                    <th className="text-center py-3 px-2 font-semibold text-gray-700 no-print">Item Discount</th>
                                    <th className="text-right py-3 px-2 font-semibold text-gray-700">Total</th>
                                    <th className="no-print w-12"></th>
                                </tr>
                                </thead>
                                <tbody>
                                {items.map((item) => {
                                    const itemSubtotal = item.price * item.quantity;
                                    let itemDiscount = 0;
                                    if (item.discountType === 'percentage') {
                                        itemDiscount = itemSubtotal * (item.discount / 100);
                                    } else if (item.discountType === 'fixed') {
                                        itemDiscount = Math.min(item.discount, itemSubtotal);
                                    }
                                    const itemTotal = itemSubtotal - itemDiscount;

                                    return (
                                        <tr key={item.id} className="border-b border-gray-100">
                                            <td className="py-4 px-2">
                                                <select
                                                    value={item.name}
                                                    onChange={(e) => handleItemSelect(item.id, e.target.value)}
                                                    className="no-print w-full px-2 py-1 mb-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                >
                                                    <option value="">Select item...</option>
                                                    {predefinedItems.map((predefinedItem) => (
                                                        <option key={predefinedItem.name} value={predefinedItem.name}>
                                                            {predefinedItem.name} - ${predefinedItem.price.toFixed(2)}
                                                        </option>
                                                    ))}
                                                </select>
                                                <span className="print-only font-medium">
                                                    {item.name === 'Custom Item' ? item.customName || 'Custom Item' : item.name}
                                                </span>
                                                {item.name === 'Custom Item' && (
                                                    <input
                                                        type="text"
                                                        placeholder="Enter custom item name"
                                                        value={item.customName || ''}
                                                        onChange={(e) => updateItem(item.id, 'customName', e.target.value)}
                                                        className="no-print w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    />
                                                )}
                                            </td>
                                            <td className="py-4 px-2 text-right">
                                                {item.name === 'Custom Item' ? (
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={item.price}
                                                        onChange={(e) => updateItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                                                        className="no-print w-20 px-2 py-1 text-right border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    />
                                                ) : null}
                                                <span className={item.name === 'Custom Item' ? 'print-only' : ''}>${item.price.toFixed(2)}</span>
                                            </td>
                                            <td className="py-4 px-2 text-center">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                                                    className="no-print w-16 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                                <span className="print-only">{item.quantity}</span>
                                            </td>
                                            <td className="py-4 px-2 text-center no-print">
                                                <div className="space-y-1">
                                                    <select
                                                        value={item.discountType}
                                                        onChange={(e) => updateItem(item.id, 'discountType', e.target.value)}
                                                        className="w-full text-xs px-1 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    >
                                                        <option value="none">No Discount</option>
                                                        <option value="percentage">% Off</option>
                                                        <option value="fixed">$ Off</option>
                                                    </select>
                                                    {(item.discountType === 'percentage' || item.discountType === 'fixed') && (
                                                        <input
                                                            type="number"
                                                            step={item.discountType === 'percentage' ? '1' : '0.01'}
                                                            min="0"
                                                            max={item.discountType === 'percentage' ? '100' : undefined}
                                                            value={item.discount}
                                                            onChange={(e) => updateItem(item.id, 'discount', parseFloat(e.target.value) || 0)}
                                                            className="w-full text-xs px-1 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            placeholder={item.discountType === 'percentage' ? '%' : '$'}
                                                        />
                                                    )}
                                                    {itemDiscount > 0 && (
                                                        <div className="text-xs text-green-600 font-semibold">
                                                            -${itemDiscount.toFixed(2)}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-4 px-2 text-right font-semibold">
                                                {itemDiscount > 0 ? (
                                                    <div>
                                                        <div className="text-gray-400 line-through text-sm">${itemSubtotal.toFixed(2)}</div>
                                                        <div className="text-green-600">${itemTotal.toFixed(2)}</div>
                                                    </div>
                                                ) : (
                                                    <span>${itemTotal.toFixed(2)}</span>
                                                )}
                                            </td>
                                            <td className="py-4 px-2 no-print">
                                                <button
                                                    onClick={() => removeItem(item.id)}
                                                    className="text-red-600 hover:text-red-800"
                                                    disabled={items.length === 1}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>

                        <button
                            onClick={addItem}
                            className="no-print mt-4 flex items-center space-x-2 text-blue-600 hover:text-blue-800"
                        >
                            <Plus size={16} />
                            <span>Add Item</span>
                        </button>

                        <div className="mt-8 flex justify-end">
                            <div className="w-80">
                                <div className="flex justify-between py-2 border-b border-gray-200">
                                    <span className="font-semibold text-gray-700">Subtotal:</span>
                                    <span className="font-semibold">${rawSubtotal.toFixed(2)}</span>
                                </div>

                                {itemsDiscount > 0 && (
                                    <div className="flex justify-between py-2 border-b border-gray-200 text-green-600">
                                        <span className="font-semibold">Item Discounts:</span>
                                        <span className="font-semibold">-${itemsDiscount.toFixed(2)}</span>
                                    </div>
                                )}

                                {globalDiscount > 0 && (
                                    <div className="flex justify-between py-2 border-b border-gray-200 text-green-600">
                                        <span className="font-semibold">
                                            Additional Discount{discountDescription && ` (${discountDescription})`}:
                                        </span>
                                        <span className="font-semibold">-${globalDiscount.toFixed(2)}</span>
                                    </div>
                                )}

                                {(itemsDiscount > 0 || globalDiscount > 0) && (
                                    <div className="flex justify-between py-2 border-b border-gray-200">
                                        <span className="font-semibold text-gray-700">After All Discounts:</span>
                                        <span className="font-semibold">${(rawSubtotal - itemsDiscount - globalDiscount).toFixed(2)}</span>
                                    </div>
                                )}

                                {deliveryFee > 0 && (
                                    <div className="flex justify-between py-2 border-b border-gray-200">
                                        <span className="font-semibold text-gray-700">
                                            Delivery Fee{deliveryType === 'custom' ? ' (Custom)' : ` (${customerCity})`}:
                                        </span>
                                        <span className="font-semibold">${deliveryFee.toFixed(2)}</span>
                                    </div>
                                )}

                                <div className="flex justify-between py-3 border-t-2 border-gray-800">
                                    <span className="text-xl font-bold text-gray-800">Total:</span>
                                    <span className="text-xl font-bold text-gray-800">${total.toFixed(2)}</span>
                                </div>

                                {(itemsDiscount > 0 || globalDiscount > 0) && (
                                    <div className="mt-2 text-center">
                                        <span className="text-sm text-green-600 font-semibold">
                                            You saved ${(itemsDiscount + globalDiscount).toFixed(2)}!
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-12 pt-8 border-t border-gray-200">
                            <div className="text-center text-gray-600">
                                <p className="text-sm">Thank you for shopping with us!</p>
                                {deliveryType === 'pickup' && (
                                    <p className="text-xs mt-2 font-semibold text-blue-600">
                                        Please bring this invoice for pickup at our store location.
                                    </p>
                                )}
                                {(deliveryType === 'delivery' || deliveryType === 'custom') && (
                                    <p className="text-xs mt-2 font-semibold text-green-600">
                                        Your order will be delivered to {customerCity || 'your specified address'}.
                                    </p>
                                )}
                                <p className="text-xs mt-2">For questions about your order, please contact us using the information above.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 text-center no-print">
                    <button
                        onClick={printInvoice}
                        className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
                    >
                        <Printer size={20} />
                        <span>Print Invoice</span>
                    </button>
                </div>
            </div>

            <style jsx>{`
                .print-only { display: none; }
                @media print {
                    .no-print { display: none !important; }
                    .print-only { display: inline !important; }
                    body { margin: 0; }
                    .print-full-width {
                        width: 100% !important;
                        max-width: none !important;
                        margin: 0 !important;
                        box-shadow: none !important;
                        border-radius: 0 !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default InvoiceGenerator;