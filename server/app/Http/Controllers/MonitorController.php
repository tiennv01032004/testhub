<?php

namespace App\Http\Controllers;

use App\Events\MonitorEvent;
use Illuminate\Http\Request;

class MonitorController extends Controller
{
    //

    public function sendMessage(Request $request) {
        broadcast(new MonitorEvent($request->message));
        return response()->json(['message' => "message sent"]);
    }
}
